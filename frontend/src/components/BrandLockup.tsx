import Image from "next/image";

/** Logo Geko | COMPARTIR #4 (estilo "logo + separador + marca"). */
export function BrandLockup({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const logo = { sm: [99, 32], md: [136, 44], lg: [210, 68] }[size];
  const word = { sm: "text-lg", md: "text-2xl", lg: "text-4xl sm:text-5xl" }[size];
  const sep = { sm: "h-8", md: "h-11", lg: "h-16 sm:h-20" }[size];
  const num = { sm: "text-xs", md: "text-sm", lg: "text-lg sm:text-xl" }[size];

  return (
    <span className="inline-flex items-center gap-4 sm:gap-6">
      <Image src="/logo-geko.svg" alt="Geko" width={logo[0]} height={logo[1]} priority unoptimized />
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
