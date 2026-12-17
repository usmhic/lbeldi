/**
 * Decorative placeholder used when a cooperative or product has no photo yet.
 * A simple eight-point star pattern in the colours of the category.
 */
const PALETTES = [
  ['#b4532a', '#f3e3c9'],
  ['#2346a0', '#e4e9f7'],
  ['#5b6b2f', '#ecefd9'],
  ['#8a3b54', '#f6e3ea'],
  ['#c48a1c', '#fbf0d6'],
] as const;

function hash(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) h = (h * 31 + input.charCodeAt(i)) >>> 0;
  return h;
}

export function Art({ seed, label, className = '' }: { seed: string; label?: string; className?: string }) {
  const [fg, bg] = PALETTES[hash(seed) % PALETTES.length];
  const id = `p${hash(seed)}`;
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: bg }} aria-hidden={!label}>
      <svg className="absolute inset-0 h-full w-full" role="presentation">
        <defs>
          <pattern id={id} width="56" height="56" patternUnits="userSpaceOnUse">
            <path
              d="M28 6 L34 22 L50 28 L34 34 L28 50 L22 34 L6 28 L22 22 Z"
              fill="none"
              stroke={fg}
              strokeOpacity="0.35"
              strokeWidth="2"
            />
            <rect x="20" y="20" width="16" height="16" transform="rotate(45 28 28)" fill={fg} fillOpacity="0.12" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
      {label ? (
        <span className="absolute inset-0 flex items-center justify-center p-4 text-center text-lg font-semibold" style={{ color: fg }}>
          {label}
        </span>
      ) : null}
    </div>
  );
}

export function Cover({ src, seed, label, className = '' }: { src?: string | null; seed: string; label?: string; className?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- cooperatives host images anywhere
    return <img src={src} alt={label ?? ''} className={`object-cover ${className}`} />;
  }
  return <Art seed={seed} label={label} className={className} />;
}
