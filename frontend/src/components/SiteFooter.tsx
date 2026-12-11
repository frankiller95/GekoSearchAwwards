import { EDITION } from "@/lib/api";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-sm text-white/50 sm:flex-row">
        <p>© {EDITION} Geko Estudio · Geko Share Awards</p>
        <p>Un voto por categoría por dispositivo / red.</p>
      </div>
    </footer>
  );
}
