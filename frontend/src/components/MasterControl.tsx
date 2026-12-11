"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { api, categoryEmoji, type MasterControlCategory, type VotingStatus } from "@/lib/api";

// Misma clave que el panel de resultados (/admin), para no pedirla dos veces.
const STORAGE_KEY = "gsa-admin-key";

const STATUS_LABEL: Record<VotingStatus, { text: string; className: string }> = {
  hidden: { text: "Oculta", className: "border-white/15 text-white/50" },
  open: { text: "● Votación abierta", className: "border-green-400/40 bg-green-500/10 text-green-300" },
  closed: { text: "Votación cerrada", className: "border-red-400/30 bg-red-500/10 text-red-300" },
};

export function MasterControl() {
  const [key, setKey] = useState("");
  const [input, setInput] = useState("");
  const [categories, setCategories] = useState<MasterControlCategory[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [resultsFor, setResultsFor] = useState<string | null>(null);

  const load = useCallback(
    (adminKey: string) =>
      api<{ data: MasterControlCategory[] }>("/admin/master-control", { headers: { "X-Admin-Key": adminKey } })
        .then((res) => {
          setError(null);
          setCategories(res.data);
          setKey(adminKey);
          sessionStorage.setItem(STORAGE_KEY, adminKey);
        })
        .catch((e: Error) => {
          setError(e.message);
          setCategories(null);
          sessionStorage.removeItem(STORAGE_KEY);
        }),
    [],
  );

  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) load(saved);
  }, [load]);

  // Refresca el conteo de votos mientras el panel está abierto.
  useEffect(() => {
    if (!key) return;
    const timer = setInterval(() => load(key), 5_000);
    return () => clearInterval(timer);
  }, [key, load]);

  async function setStatus(cat: MasterControlCategory, status: VotingStatus) {
    if (status === "closed" && !confirm(`¿Cerrar la votación de "${cat.name}"? Ya no se aceptarán más votos.`)) return;
    if (status === "hidden" && !confirm(`¿Ocultar "${cat.name}" de la página pública?`)) return;

    setBusy(cat.slug);
    setError(null);
    try {
      const res = await api<{ message: string; data: MasterControlCategory }>(`/admin/categories/${cat.slug}/status`, {
        method: "PATCH",
        headers: { "X-Admin-Key": key },
        body: JSON.stringify({ voting_status: status }),
      });
      setNotice(res.message);
      setCategories((prev) => prev?.map((c) => (c.id === res.data.id ? res.data : c)) ?? null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function resetVotes(cat: MasterControlCategory) {
    const total = `${cat.votes_count} ${cat.votes_count === 1 ? "voto" : "votos"}`;
    if (
      !confirm(
        `¿Estás seguro de reiniciar la votación de "${cat.name}"?\n\nSe borrarán ${total} y no se pueden recuperar. Todos podrán volver a votar en esta categoría.`,
      )
    )
      return;

    setBusy(cat.slug);
    setError(null);
    try {
      const res = await api<{ message: string; data: MasterControlCategory }>(`/admin/categories/${cat.slug}/votes`, {
        method: "DELETE",
        headers: { "X-Admin-Key": key },
      });
      setNotice(res.message);
      setCategories((prev) => prev?.map((c) => (c.id === res.data.id ? res.data : c)) ?? null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  if (!categories) {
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
    <div className="space-y-4">
      {error && <p className="text-center text-red-300">{error}</p>}
      {notice && !error && <p className="text-center text-gold">{notice}</p>}

      {categories.map((cat, i) => {
        const label = STATUS_LABEL[cat.voting_status];
        const isBusy = busy === cat.slug;

        return (
          <section
            key={cat.id}
            className={`space-y-4 rounded-2xl border p-4 transition sm:p-5 ${
              cat.voting_status === "open" ? "border-gold/60 bg-gold/[0.06]" : "border-white/10"
            }`}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <span className="shrink-0 pt-0.5 font-display text-xl text-white/20 sm:text-3xl">{String(i + 1).padStart(2, "0")}</span>
                <span className="shrink-0 text-2xl sm:text-3xl">{categoryEmoji[cat.slug] ?? "🏆"}</span>
                <div className="min-w-0">
                  <h2 className="font-display text-xl uppercase leading-tight tracking-[0.04em] sm:text-2xl">{cat.name}</h2>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
                    <span className={`whitespace-nowrap rounded-full border px-3 py-0.5 text-[11px] uppercase tracking-wider ${label.className}`}>
                      {label.text}
                    </span>
                    <span className="whitespace-nowrap tabular-nums text-white/50">
                      {cat.votes_count} {cat.votes_count === 1 ? "voto" : "votos"} · {cat.nominees_count} nominados
                    </span>
                  </div>
                </div>
              </div>

              {cat.voting_status === "closed" && (
                <button
                  onClick={() => setResultsFor(cat.slug)}
                  className="w-full rounded-full bg-gold px-5 py-3 text-sm font-bold uppercase tracking-wider text-ink transition hover:bg-gold-light sm:hidden"
                >
                  ✉ Ver resultados
                </button>
              )}

              <div className="flex shrink-0 gap-2">
                {cat.voting_status === "hidden" && (
                  <button
                    onClick={() => setStatus(cat, "open")}
                    disabled={isBusy}
                    className="flex-1 whitespace-nowrap rounded-full bg-gold px-6 py-3 text-sm font-bold uppercase tracking-wider text-ink transition hover:bg-gold-light disabled:opacity-40 sm:flex-none sm:py-2.5"
                  >
                    Activar votación
                  </button>
                )}
                {cat.voting_status === "open" && (
                  <button
                    onClick={() => setStatus(cat, "closed")}
                    disabled={isBusy}
                    className="flex-1 whitespace-nowrap rounded-full bg-red-500 px-6 py-3 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-red-400 disabled:opacity-40 sm:flex-none sm:py-2.5"
                  >
                    Cerrar votación
                  </button>
                )}
                {cat.voting_status === "closed" && (
                  <button
                    onClick={() => setStatus(cat, "open")}
                    disabled={isBusy}
                    className="flex-1 whitespace-nowrap rounded-full border border-white/20 px-5 py-3 text-sm disabled:opacity-40 sm:flex-none sm:py-2.5"
                  >
                    Reabrir
                  </button>
                )}
                {cat.voting_status !== "hidden" && (
                  <button
                    onClick={() => setStatus(cat, "hidden")}
                    disabled={isBusy}
                    className="whitespace-nowrap rounded-full px-4 py-3 text-sm text-white/40 hover:text-white/70 disabled:opacity-40 sm:py-2.5"
                  >
                    Ocultar
                  </button>
                )}
              </div>
            </div>

            {cat.voting_status === "closed" && (
              <button
                onClick={() => setResultsFor(cat.slug)}
                className="hidden w-full rounded-full bg-gold px-5 py-3 text-sm font-bold uppercase tracking-wider text-ink transition hover:bg-gold-light sm:block"
              >
                ✉ Ver resultados
              </button>
            )}

            {cat.voting_status !== "hidden" && <LiveBreakdown category={cat} />}

            {cat.votes_count > 0 && (
              <div className="flex justify-end">
                <button
                  onClick={() => resetVotes(cat)}
                  disabled={isBusy}
                  className="whitespace-nowrap rounded-full border border-red-400/40 px-4 py-2 text-xs uppercase tracking-wider text-red-300 transition hover:bg-red-500/10 disabled:opacity-40"
                >
                  ↺ Reiniciar votos
                </button>
              </div>
            )}
          </section>
        );
      })}

      {resultsFor && (
        <ResultsSheet
          category={categories.find((c) => c.slug === resultsFor)!}
          onClose={() => setResultsFor(null)}
        />
      )}
    </div>
  );
}

/** Votos y porcentaje de cada nominado, en vivo. */
function LiveBreakdown({ category }: { category: MasterControlCategory }) {
  const leaderVotes = category.nominees[0]?.votes ?? 0;

  return (
    <ul className="w-full space-y-2">
      {category.nominees.map((n) => {
        const leading = leaderVotes > 0 && n.votes === leaderVotes;
        return (
          <li key={n.id} className="relative overflow-hidden rounded-lg bg-white/5 px-3 py-2.5 text-sm sm:px-4">
            <span
              className={`absolute inset-y-0 left-0 transition-[width] duration-700 ${leading ? "bg-gold/30" : "bg-white/10"}`}
              style={{ width: `${n.percent}%` }}
            />
            <span className="relative flex items-center justify-between gap-3">
              <span className={`min-w-0 truncate ${leading ? "font-semibold text-gold" : ""}`}>{n.name}</span>
              <span className="shrink-0 whitespace-nowrap tabular-nums text-white/80">
                {n.votes} {n.votes === 1 ? "voto" : "votos"} · <span className="font-semibold">{n.percent}%</span>
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Hoja de resultados de una categoría cerrada, lista para imprimir y meter en el sobre. */
function ResultsSheet({ category, onClose }: { category: MasterControlCategory; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const winner = category.votes_count > 0 ? category.nominees[0] : null;
  const closedAt = new Date().toLocaleString("es-CO", { dateStyle: "long", timeStyle: "short" });

  return createPortal(
    <div
      className="print-sheet fixed inset-0 z-50 overflow-y-auto bg-black/80 p-4 backdrop-blur-sm print:static print:bg-white print:p-0"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="mx-auto my-4 max-w-lg rounded-3xl border border-gold/50 bg-ink p-5 text-white sm:my-8 sm:p-8 shadow-2xl print:my-0 print:max-w-none print:border-2 print:border-black print:bg-white print:text-black print:shadow-none"
      >
        <p className="text-center text-[10px] uppercase tracking-[0.25em] text-gold sm:text-xs sm:tracking-[0.35em] print:text-black">Geko Awards · Resultado oficial</p>
        <p className="mt-6 text-center text-xs uppercase tracking-[0.3em] text-white/50 print:text-black/60">Categoría</p>
        <h2 className="mt-1 text-center font-display text-2xl uppercase leading-tight tracking-[0.06em] sm:text-3xl">
          {categoryEmoji[category.slug] ?? "🏆"} {category.name}
        </h2>

        <div className="mt-6 rounded-2xl border border-gold/40 bg-gold/10 p-4 text-center sm:mt-8 sm:p-6 print:border-black print:bg-transparent">
          <p className="text-xs uppercase tracking-[0.3em] text-gold print:text-black">Ganador</p>
          {winner ? (
            <>
              <p className="mt-2 font-display text-3xl uppercase leading-tight sm:text-4xl">🏆 {winner.name}</p>
              <p className="mt-1 text-sm text-white/70 print:text-black/70">
                {winner.votes} {winner.votes === 1 ? "voto" : "votos"} · {winner.percent}%
              </p>
              {category.tie_break && (
                <p className="mt-2 text-xs text-white/50 print:text-black/60">
                  Empate en votos: gana quien alcanzó primero ese total.
                </p>
              )}
            </>
          ) : (
            <p className="mt-2 text-white/60 print:text-black/60">Esta categoría no recibió votos.</p>
          )}
        </div>

        <table className="mt-6 w-full text-sm sm:mt-8">
          <thead>
            <tr className="border-b border-white/15 text-left text-xs uppercase tracking-wider text-white/50 print:border-black print:text-black/60">
              <th className="py-2 pr-2">#</th>
              <th className="py-2">Nominado</th>
              <th className="py-2 text-right">Votos</th>
              <th className="py-2 text-right">%</th>
            </tr>
          </thead>
          <tbody>
            {category.nominees.map((n) => (
              <tr key={n.id} className="border-b border-white/5 print:border-black/20">
                <td className="py-2 pr-2 tabular-nums text-white/50 print:text-black/60">{n.position}</td>
                <td className="py-2">{n.name}</td>
                <td className="py-2 text-right tabular-nums">{n.votes}</td>
                <td className="py-2 text-right tabular-nums">{n.percent}%</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-semibold">
              <td />
              <td className="pt-3">Total</td>
              <td className="pt-3 text-right tabular-nums">{category.votes_count}</td>
              <td className="pt-3 text-right tabular-nums">100%</td>
            </tr>
          </tfoot>
        </table>

        <p className="mt-8 text-center text-xs text-white/40 print:text-black/50">Generado el {closedAt}</p>

        <div className="mt-6 flex gap-3 sm:justify-center print:hidden">
          <button
            onClick={() => window.print()}
            className="flex-1 rounded-full bg-gold px-6 py-3 text-sm font-bold uppercase tracking-wider text-ink transition hover:bg-gold-light sm:flex-none sm:py-2.5"
          >
            Imprimir
          </button>
          <button onClick={onClose} className="flex-1 rounded-full border border-white/20 px-6 py-3 text-sm sm:flex-none sm:py-2.5">
            Cerrar
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
