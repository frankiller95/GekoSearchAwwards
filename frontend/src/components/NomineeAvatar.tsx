/* eslint-disable @next/next/no-img-element */
export function NomineeAvatar({ name, photoUrl, className = "" }: { name: string; photoUrl: string | null; className?: string }) {
  if (photoUrl) {
    return <img src={photoUrl} alt={name} className={`aspect-square w-full object-cover ${className}`} />;
  }

  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={`grid aspect-square w-full place-items-center bg-gradient-to-br from-gold/30 via-white/5 to-transparent ${className}`}>
      <span className="font-display text-5xl text-gold/80">{initials}</span>
    </div>
  );
}
