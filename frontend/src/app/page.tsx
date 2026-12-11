import { CategoryGrid } from "@/components/CategoryGrid";
import { BrandLockup } from "@/components/BrandLockup";
import { SiteHeader } from "@/components/SiteHeader";
import { EDITION } from "@/lib/api";

export default function Home() {
  return (
    <>
      <SiteHeader showLogo={false} />
      <main className="flex-1">
        <section className="mx-auto flex max-w-6xl flex-col items-center px-5 pb-16 pt-6 text-center sm:pt-12">
          <div className="text-[0.75rem] sm:text-base">
            <BrandLockup size="lg" />
          </div>

          <h1 className="text-gold-gradient mt-14 font-display text-5xl font-semibold uppercase tracking-[0.12em] sm:text-7xl">
            Geko Share Awards
          </h1>
          <p className="mt-3 font-display text-xl uppercase tracking-[0.35em] text-white sm:text-2xl">
            Nominados {EDITION}
          </p>

          <p className="mx-auto mt-8 max-w-xl text-lg text-white/60">
            Cinco categorías, un solo voto por cada una. Elige a tus favoritos y descubre quién se lleva el trofeo.
          </p>
          <a
            href="#categorias"
            className="mt-10 inline-block rounded-full bg-gold px-10 py-4 font-display text-lg uppercase tracking-[0.2em] text-ink transition hover:bg-gold-light"
          >
            Votar ahora
          </a>
        </section>

        <section id="categorias" className="mx-auto max-w-6xl scroll-mt-8 px-5 pb-24">
          <h2 className="text-gold-gradient mb-8 font-display text-3xl uppercase tracking-[0.15em] sm:text-4xl">
            Categorías
          </h2>
          <CategoryGrid />
        </section>
      </main>
    </>
  );
}
