import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-ink/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gold text-lg font-black text-ink">G</span>
          <span className="font-display text-lg tracking-wide">
            Geko Share <span className="text-gold">Awards</span>
          </span>
        </Link>
        <nav className="flex items-center gap-6 text-sm text-white/70">
          <Link href="/#categorias" className="hover:text-gold">Categorías</Link>
          <Link href="/ganadores" className="hover:text-gold">Ganadores</Link>
        </nav>
      </div>
    </header>
  );
}
