/**
 * Calm placeholder for cooperatives and products that have no photo yet:
 * a soft tint with one large zellige star, picked from the item's id.
 */
const PALETTES = [
  ['#b4532a', '#f6e6dc'],
  ['#2346a0', '#e7ecf8'],
  ['#4f6128', '#ebefdc'],
  ['#8a3b54', '#f5e4ea'],
  ['#a87412', '#f8edd3'],
] as const;

function hash(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) h = (h * 31 + input.charCodeAt(i)) >>> 0;
  return h;
}

export function Art({ seed, className = '' }: { seed: string; className?: string }) {
  const [fg, bg] = PALETTES[hash(seed) % PALETTES.length];
  const turn = (hash(seed) % 4) * 11;
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: bg }} aria-hidden>
      <svg
        viewBox="0 0 200 200"
        className="absolute inset-0 m-auto h-[72%] w-[72%]"
        style={{ transform: `rotate(${turn}deg)` }}
      >
        <g fill="none" stroke={fg} strokeWidth="1.5" strokeOpacity="0.35">
          <rect x="45" y="45" width="110" height="110" />
          <rect x="45" y="45" width="110" height="110" transform="rotate(45 100 100)" />
          <circle cx="100" cy="100" r="30" />
        </g>
        <circle cx="100" cy="100" r="8" fill={fg} fillOpacity="0.25" />
      </svg>
    </div>
  );
}

export function Cover({
  src,
  seed,
  alt = '',
  className = '',
}: {
  src?: string | null;
  seed: string;
  alt?: string;
  className?: string;
}) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- cooperatives host images anywhere
    return <img src={src} alt={alt} loading="lazy" className={`object-cover ${className}`} />;
  }
  return <Art seed={seed} className={className} />;
}

export function StarMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="5" y="5" width="14" height="14" rx="1" />
        <rect x="5" y="5" width="14" height="14" rx="1" transform="rotate(45 12 12)" />
      </g>
    </svg>
  );
}
