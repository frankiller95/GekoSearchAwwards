import type { Metadata } from "next";
import { WinnersList } from "@/components/WinnersList";

export const metadata: Metadata = { title: "Ganadores · Geko Share Awards" };

export default function WinnersPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-16">
      <p className="text-xs uppercase tracking-[0.4em] text-gold">Resultados</p>
      <h1 className="mb-10 mt-2 font-display text-4xl sm:text-5xl">Ganadores</h1>
      <WinnersList />
    </main>
  );
}
