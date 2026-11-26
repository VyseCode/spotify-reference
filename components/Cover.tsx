const palettes = [
  ["#1db954", "#0b3d2e"],
  ["#8d67ab", "#301934"],
  ["#e8115b", "#4a0e2b"],
  ["#e91429", "#3d0d12"],
  ["#509bf5", "#14294d"],
  ["#f59e0b", "#3f2a06"],
  ["#00a8a8", "#063f42"],
  ["#ba5d07", "#3d1f05"],
];

export function Cover({
  seed,
  label,
  className = "h-12 w-12",
  rounded = "rounded",
}: {
  seed: string;
  label?: string;
  className?: string;
  rounded?: string;
}) {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  const [from, to] = palettes[hash % palettes.length];
  return (
    <div
      aria-label={label ? `${label} cover art` : undefined}
      role={label ? "img" : undefined}
      className={`relative flex shrink-0 items-center justify-center overflow-hidden ${rounded} ${className}`}
      style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
    >
      <span className="absolute -right-3 -top-4 h-12 w-12 rounded-full bg-white/10" />
      <span className="absolute -bottom-5 -left-2 h-14 w-14 rounded-full bg-black/20" />
      {label && (
        <span className="relative line-clamp-2 px-1 text-center text-[10px] font-extrabold uppercase tracking-widest text-white/90">
          {label}
        </span>
      )}
    </div>
  );
}
