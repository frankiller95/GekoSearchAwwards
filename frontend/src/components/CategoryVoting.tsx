"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { api, ApiError, categoryEmoji, type CategoryDetail } from "@/lib/api";
import { NomineeAvatar } from "./NomineeAvatar";

export function CategoryVoting({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [category, setCategory] = useState<CategoryDetail | null>(null);
  const [votingOpen, setVotingOpen] = useState(true);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [notFound, setNotFound] = useState(false);

  const load = useCallback(() => {
    api<{ voting_open: boolean; data: CategoryDetail }>(`/categories/${slug}`)
      .then((res) => {
        setCategory(res.data);
        setVotingOpen(res.voting_open);
      })
      .catch((e: ApiError) => (e.status === 404 ? setNotFound(true) : setMessage({ type: "error", text: e.message })));
  }, [slug]);

  useEffect(() => {
    load();
    // Detecta si el control maestro cierra la votación mientras el usuario está aquí.
    const timer = setInterval(load, 10_000);
    return () => clearInterval(timer);
  }, [load]);

  async function vote() {
    if (!selected) return;
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await api<{ message: string }>(`/categories/${slug}/vote`, {
        method: "POST",
        body: JSON.stringify({ nominee_id: selected }),
      });
      setMessage({ type: "ok", text: res.message });
      load();
    } catch (e) {
      setMessage({ type: "error", text: (e as Error).message });
      load();
    } finally {
      setSubmitting(false);
    }
  }

  if (notFound) {
    return (
      <div className="py-24 text-center">
        <p className="text-white/60">Esta categoría aún no está disponible.</p>
        <Link href="/" className="mt-4 inline-block text-gold underline">Volver al inicio</Link>
      </div>
    );
  }

  if (!category) {
    return <div className="py-24 text-center text-white/50">{message?.text ?? "Cargando nominados…"}</div>;
  }

  const isOpen = votingOpen && category.voting_status === "open";
  const canVote = isOpen && !category.has_voted && !category.winner;

  return (
    <div>
      <Link href="/#categorias" className="text-sm text-white/50 hover:text-gold">← Todas las categorías</Link>

      <div className="mt-6 flex flex-col items-start gap-2">
        <span className="text-5xl">{categoryEmoji[category.slug] ?? "🏆"}</span>
        <p className="text-xs uppercase tracking-[0.3em] text-gold">Categoría</p>
        <h1 className="text-gold-gradient font-display text-4xl uppercase tracking-[0.1em] sm:text-6xl">{category.name}</h1>
        {category.description && <p className="max-w-2xl text-white/60">{category.description}</p>}
      </div>

      {category.winner && (
        <div className="mt-8 rounded-2xl border border-gold/40 bg-gold/10 p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Ganador</p>
          <p className="mt-1 font-display text-3xl">🏆 {category.winner.name}</p>
          <p className="text-sm text-white/60">{category.winner.total_votes} votos</p>
        </div>
      )}

      {category.has_voted && !category.winner && (
        <p className="mt-8 rounded-xl border border-white/15 bg-white/5 p-4 text-white/80">
          ✓ Ya registraste tu voto en esta categoría. ¡Gracias por participar!
        </p>
      )}

      {!isOpen && !category.winner && (
        <p className="mt-8 rounded-xl border border-white/15 bg-white/5 p-4 text-white/80">La votación de esta categoría está cerrada.</p>
      )}

      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {category.nominees.map((nominee) => {
          const isSelected = selected === nominee.id;
          const isMyVote = category.voted_nominee_id === nominee.id;
          const isWinner = category.winner?.nominee_id === nominee.id;

          return (
            <button
              key={nominee.id}
              type="button"
              disabled={!canVote}
              onClick={() => setSelected(nominee.id)}
              className={`group overflow-hidden rounded-2xl border text-left transition ${
                isSelected || isWinner
                  ? "border-gold shadow-[0_0_30px_-8px] shadow-gold/60"
                  : "border-white/10 enabled:hover:border-white/40"
              } disabled:cursor-default`}
            >
              <NomineeAvatar name={nominee.name} photoUrl={nominee.photo_url} />
              <div className="p-4">
                <p className="font-display text-lg uppercase tracking-wide">{nominee.name}</p>
                {nominee.description && <p className="mt-1 line-clamp-2 text-xs text-white/50">{nominee.description}</p>}
                {isMyVote && <p className="mt-2 text-xs font-semibold text-gold">Tu voto</p>}
                {isWinner && <p className="mt-2 text-xs font-semibold text-gold">🏆 Ganador</p>}
              </div>
            </button>
          );
        })}
      </div>

      {message && (
        <p className={`mt-6 text-center ${message.type === "ok" ? "text-gold" : "text-red-300"}`}>{message.text}</p>
      )}

      {canVote && (
        <div className="sticky bottom-4 mt-8 flex justify-center">
          <button
            type="button"
            onClick={vote}
            disabled={!selected || submitting}
            className="rounded-full bg-gold px-10 py-4 font-display text-lg uppercase tracking-[0.15em] text-ink shadow-xl transition hover:bg-gold-light disabled:opacity-40"
          >
            {submitting ? "Enviando…" : selected ? "Confirmar voto" : "Selecciona un nominado"}
          </button>
        </div>
      )}
    </div>
  );
}
