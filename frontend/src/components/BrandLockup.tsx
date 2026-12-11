import Image from "next/image";

/** Logo Geko | COMPARTIR #4 (estilo "logo + separador + marca"). */
export function BrandLockup({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const logo = { sm: [99, 32], md: [136, 44], lg: [210, 68] }[size];
  // Ancho del logo por breakpoint (el alto se ajusta solo para mantener la proporción).
  const logoW = { sm: "w-[99px]", md: "w-[136px]", lg: "w-[110px] sm:w-[160px] md:w-[210px]" }[size];
  const word = { sm: "text-lg", md: "text-2xl", lg: "text-xl sm:text-3xl md:text-5xl" }[size];
  const sep = { sm: "h-8", md: "h-11", lg: "h-10 sm:h-14 md:h-20" }[size];
  const num = { sm: "text-xs", md: "text-sm", lg: "text-xs sm:text-base md:text-xl" }[size];
  const gap = size === "lg" ? "gap-3 sm:gap-5 md:gap-6" : "gap-4 sm:gap-6";

  return (
    <span className={`inline-flex items-center ${gap}`}>
      <Image
        src="/logo-geko.svg"
        alt="Geko"
        width={logo[0]}
        height={logo[1]}
        className={`h-auto ${logoW}`}
        priority
        unoptimized
      />
      <span className={`w-px ${sep} bg-gradient-to-b from-transparent via-gold to-transparent`} aria-hidden />
      <span className="flex flex-col items-center leading-none">
        <span className={`font-logo font-semibold uppercase tracking-[0.12em] text-white ${word}`}>Compartir</span>
        <span className="mt-1.5 flex w-full items-center gap-2">
          <span className="h-px flex-1 bg-gold/70" />
          <span className={`font-logo font-bold tracking-[0.25em] text-gold ${num}`}>#4</span>
          <span className="h-px flex-1 bg-gold/70" />
        </span>
      </span>
    </span>
  );
}
