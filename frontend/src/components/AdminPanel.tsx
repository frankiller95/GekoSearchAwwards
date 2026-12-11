"use client";

import { useCallback, useEffect, useState } from "react";
import { api, type AdminResult } from "@/lib/api";

const STORAGE_KEY = "gsa-admin-key";

export function AdminPanel() {
  const [key, setKey] = useState("");
  const [input, setInput] = useState("");
  const [results, setResults] = useState<AdminResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(
    (adminKey: string) =>
      api<{ data: AdminResult[] }>("/admin/results", { headers: { "X-Admin-Key": adminKey } })
        .then((res) => {
          setError(null);
          setResults(res.data);
          setKey(adminKey);
          sessionStorage.setItem(STORAGE_KEY, adminKey);
        })
        .catch((e: Error) => {
          setError(e.message);
          setResults(null);
          sessionStorage.removeItem(STORAGE_KEY);
        }),
    [],
  );

  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) load(saved);
  }, [load]);

  async function act(slug: string, method: "POST" | "DELETE") {
    setBusy(slug);
    setError(null);
    try {
      const path = method === "POST" ? `/admin/categories/${slug}/reveal-winner` : `/admin/categories/${slug}/winner`;
      await api(path, { method, headers: { "X-Admin-Key": key } });
      await load(key);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  if (!results) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          load(input);
        }}
        className="mx-auto max-w-sm space-y-4"
      >
        <label className="block text-sm text-white/70" htmlFor="admin-key">Clave de administración</label>
        <input
          id="admin-key"
          type="password"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 outline-none focus:border-gold"
        />
        <button className="w-full rounded-full bg-gold py-3 font-bold text-ink">Entrar</button>
        {error && <p className="text-center text-sm text-red-300">{error}</p>}
      </form>
    );
  }

  return (
    <div className="space-y-6">
      {error && <p className="text-center text-red-300">{error}</p>}
      {results.map((cat) => (
        <section key={cat.id} className="rounded-2xl border border-white/10 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl">{cat.name}</h2>
              <p className="text-sm text-white/50">{cat.total_votes} votos en total</p>
            </div>
            <div className="flex gap-2">
              {cat.winner_nominee_id && (
                <button
                  onClick={() => act(cat.slug, "DELETE")}
                  disabled={busy === cat.slug}
                  className="rounded-full border border-white/20 px-5 py-2 text-sm disabled:opacity-40"
                >
                  Ocultar ganador
                </button>
              )}
              <button
                onClick={() => act(cat.slug, "POST")}
                disabled={busy === cat.slug || cat.total_votes === 0}
                className="rounded-full bg-gold px-5 py-2 text-sm font-bold text-ink disabled:opacity-40"
              >
                {cat.winner_nominee_id ? "Recalcular ganador" : "🏆 Revelar ganador"}
              </button>
            </div>
          </div>
          <ul className="mt-4 space-y-2">
            {cat.nominees.map((n) => {
              const pct = cat.total_votes ? Math.round((n.votes / cat.total_votes) * 100) : 0;
              return (
                <li key={n.id} className="relative overflow-hidden rounded-lg bg-white/5 px-4 py-2 text-sm">
                  <span className="absolute inset-y-0 left-0 bg-gold/20" style={{ width: `${pct}%` }} />
                  <span className="relative flex justify-between">
                    <span>{cat.winner_nominee_id === n.id ? "🏆 " : ""}{n.name}</span>
                    <span className="tabular-nums text-white/70">{n.votes} · {pct}%</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
