"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, categoryEmoji, type PublicWinner } from "@/lib/api";
import { NomineeAvatar } from "./NomineeAvatar";

export function WinnersList() {
  const [winners, setWinners] = useState<PublicWinner[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ data: PublicWinner[] }>("/winners")
      .then((res) => setWinners(res.data))
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <p className="text-center text-red-300">{error}</p>;
  if (!winners) return <p className="text-center text-white/50">Cargando…</p>;
  if (winners.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 p-10 text-center text-white/60">
        Aún no se ha revelado ningún ganador. <Link href="/#categorias" className="text-gold underline">¡Ve a votar!</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {winners.map((w) => (
        <article key={w.category.id} className="overflow-hidden rounded-2xl border border-gold/40 bg-gold/5">
          <NomineeAvatar name={w.nominee.name} photoUrl={w.nominee.photo_url} />
          <div className="p-5">
            <p className="text-xs uppercase tracking-[0.3em] text-gold">
              {categoryEmoji[w.category.slug] ?? "🏆"} {w.category.name}
            </p>
            <p className="mt-2 font-display text-2xl uppercase tracking-wide">{w.nominee.name}</p>
            <p className="text-sm text-white/50">{w.total_votes} votos</p>
          </div>
        </article>
      ))}
    </div>
  );
}
