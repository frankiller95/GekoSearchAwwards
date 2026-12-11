import type { Metadata } from "next";
import { WinnersList } from "@/components/WinnersList";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "Ganadores · Geko Share Awards" };

export default function WinnersPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-16">
        <p className="text-xs uppercase tracking-[0.4em] text-gold">Resultados</p>
        <h1 className="text-gold-gradient mb-10 mt-2 font-display text-4xl uppercase tracking-[0.12em] sm:text-6xl">Ganadores</h1>
        <WinnersList />
      </main>
    </>
  );
}
