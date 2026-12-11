import Link from "next/link";
import { BrandLockup } from "./BrandLockup";

/** Cambiar a true cuando se publiquen los ganadores. */
const SHOW_WINNERS = false;

/** En el inicio el logo va grande en el hero, así que ahí se usa showLogo={false}. */
export function SiteHeader({ showLogo = true }: { showLogo?: boolean }) {
  return (
    <header className={`relative z-20 ${showLogo ? "border-b border-white/10 bg-ink/70 backdrop-blur" : ""}`}>
      <div className={`mx-auto flex max-w-6xl items-center px-5 py-5 ${showLogo ? "justify-center md:justify-between" : "justify-end"}`}>
        {showLogo && (
          <Link href="/" aria-label="Inicio">
            <BrandLockup size="sm" />
          </Link>
        )}
        <nav
          className={`items-center gap-8 font-display text-sm uppercase tracking-[0.2em] text-white/70 ${showLogo ? "hidden md:flex" : "flex"}`}
        >
          <Link href="/#categorias" className="hover:text-gold">Categorías</Link>
          {SHOW_WINNERS && <Link href="/ganadores" className="hover:text-gold">Ganadores</Link>}
        </nav>
      </div>
    </header>
  );
}
