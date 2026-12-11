import { CategoryGrid } from "@/components/CategoryGrid";
import { EDITION } from "@/lib/api";

export default function Home() {
  return (
    <main className="flex-1">
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-20 text-center sm:pt-28">
        <p className="text-xs uppercase tracking-[0.4em] text-gold">Edición {EDITION}</p>
        <h1 className="mt-4 font-display text-5xl font-extrabold leading-tight sm:text-7xl">
          Geko Share <span className="text-gold">Awards</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-white/60">
          Cinco categorías, un solo voto por cada una. Elige a tus favoritos y descubre quién se lleva el trofeo.
        </p>
        <a
          href="#categorias"
          className="mt-10 inline-block rounded-full bg-gold px-10 py-4 font-bold uppercase tracking-wider text-ink transition hover:bg-gold-light"
        >
          Votar ahora
        </a>
      </section>

      <section id="categorias" className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-24">
        <h2 className="mb-8 font-display text-3xl sm:text-4xl">Categorías</h2>
        <CategoryGrid />
      </section>
    </main>
  );
}
