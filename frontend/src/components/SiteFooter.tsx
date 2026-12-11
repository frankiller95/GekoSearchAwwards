import { EDITION } from "@/lib/api";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-sm text-white/50 sm:flex-row">
        <p>© {EDITION} Geko Estudio · Compartir #4</p>
        <p>
          Developed by:{" "}
          <a href="https://frajarele.dev/es" target="_blank" rel="noopener" className="text-white/70 hover:text-gold">
            frajarele.dev
          </a>
        </p>
      </div>
    </footer>
  );
}
