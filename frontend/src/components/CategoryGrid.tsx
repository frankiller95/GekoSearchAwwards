"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, categoryEmoji, type CategorySummary } from "@/lib/api";

export function CategoryGrid() {
  const [categories, setCategories] = useState<CategorySummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ data: CategorySummary[] }>("/categories")
      .then((res) => setCategories(res.data))
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) {
    return <p className="rounded-xl border border-red-400/30 bg-red-500/10 p-6 text-center text-red-200">{error}</p>;
  }

  if (!categories) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-56 animate-pulse rounded-2xl bg-white/5" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category, i) => (
        <article
          key={category.id}
          className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 transition hover:border-gold/60"
        >
          <span className="absolute right-5 top-4 font-display text-5xl text-white/5">{String(i + 1).padStart(2, "0")}</span>
          <span className="text-4xl">{categoryEmoji[category.slug] ?? "🏆"}</span>
          <h3 className="mt-4 font-display text-2xl uppercase tracking-[0.08em]">{category.name}</h3>
          {category.description && <p className="mt-2 text-sm text-white/60">{category.description}</p>}

          <div className="mt-5 flex items-center">
            <div className="flex -space-x-3">
              {category.nominees.map((n) =>
                n.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={n.id}
                    src={n.photo_url}
                    alt={n.name}
                    title={n.name}
                    className="h-11 w-11 rounded-full border-2 border-ink object-cover object-[50%_20%]"
                  />
                ) : (
                  <span
                    key={n.id}
                    title={n.name}
                    className="grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-gold/30 text-xs font-bold text-gold"
                  >
                    {n.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                  </span>
                ),
              )}
            </div>
            <p className="ml-4 text-xs uppercase tracking-widest text-white/40">{category.nominees_count} nominados</p>
          </div>

          <div className="mt-auto pt-6">
            {category.winner ? (
              <Link href={`/categorias/${category.slug}`} className="block rounded-full bg-gold/15 px-5 py-2.5 text-center text-sm font-semibold text-gold">
                🏆 Ganador: {category.winner.name}
              </Link>
            ) : category.has_voted ? (
              <Link href={`/categorias/${category.slug}`} className="block rounded-full border border-white/15 px-5 py-2.5 text-center text-sm text-white/70">
                ✓ Ya votaste
              </Link>
            ) : (
              <Link
                href={`/categorias/${category.slug}`}
                className="block rounded-full bg-gold px-5 py-2.5 text-center text-sm font-bold uppercase tracking-wider text-ink transition group-hover:bg-gold-light"
              >
                Votar
              </Link>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
