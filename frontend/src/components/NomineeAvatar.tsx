/* eslint-disable @next/next/no-img-element */
export function NomineeAvatar({ name, photoUrl, className = "" }: { name: string; photoUrl: string | null; className?: string }) {
  if (photoUrl) {
    return (
      <div className="overflow-hidden">
        <img
        src={photoUrl}
        alt={name}
        loading="lazy"
          className={`aspect-[4/5] w-full object-cover object-[50%_25%] transition duration-500 group-hover:scale-105 ${className}`}
        />
      </div>
    );
  }

  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={`grid aspect-[4/5] w-full place-items-center bg-gradient-to-br from-gold/30 via-white/5 to-transparent ${className}`}>
      <span className="text-gold-gradient font-display text-6xl">{initials}</span>
    </div>
  );
}
