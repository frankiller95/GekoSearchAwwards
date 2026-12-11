import type { Metadata } from "next";
import { MasterControl } from "@/components/MasterControl";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Control maestro · Geko Share Awards",
  robots: { index: false, follow: false },
};

export default function MasterControlPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-5 sm:py-16">
        <h1 className="text-gold-gradient mb-2 text-center font-display text-3xl uppercase tracking-[0.1em] sm:text-4xl sm:tracking-[0.12em]">Control maestro</h1>
        <p className="mb-6 text-center text-sm text-white/50 sm:mb-10">Habilita la votación de cada categoría y ciérrala cuando termine.</p>
        <MasterControl />
      </main>
    </>
  );
}
