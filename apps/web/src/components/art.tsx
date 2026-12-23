import { RUG_TILE, rugFor } from '@lbeldi/shared';

/** Woven placeholder for cooperatives and products that have no photo yet, picked from their id. */
export function Art({ seed, className = '' }: { seed: string; className?: string }) {
  const rug = rugFor(seed);
  // Two placeholders with the same rug share the same pattern, so repeating the id is harmless.
  const id = `rug-${rug.variant}`;
  return (
    <div
      className={`overflow-hidden ${className}`}
      style={{ background: rug.background }}
      aria-hidden
    >
      <svg viewBox="-14 -14 28 28" className="h-full w-full overflow-visible">
        <defs>
          <pattern id={id} width={RUG_TILE} height={RUG_TILE} patternUnits="userSpaceOnUse">
            <path fill={rug.main} d={rug.mainPath} />
            <path fill={rug.accent} d={rug.accentPath} />
          </pattern>
        </defs>
        {/* Two rows of lozenges, and as many columns as the box is wide. */}
        <rect
          x="-140"
          y="-140"
          width="280"
          height="280"
          fill={`url(#${id})`}
          shapeRendering="crispEdges"
        />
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

/** The logo (assets/brand/icon.svg). */
export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="15" className="fill-madder" />
      <path
        fill="#fff"
        d="M28.8 9.6h6.4v6.4h-6.4zM22.4 16h6.4v6.4h-6.4zM28.8 16h6.4v6.4h-6.4zM35.2 16h6.4v6.4h-6.4zM16 22.4h6.4v6.4h-6.4zM22.4 22.4h6.4v6.4h-6.4zM35.2 22.4h6.4v6.4h-6.4zM41.6 22.4h6.4v6.4h-6.4zM9.6 28.8h6.4v6.4h-6.4zM16 28.8h6.4v6.4h-6.4zM41.6 28.8h6.4v6.4h-6.4zM48 28.8h6.4v6.4h-6.4zM16 35.2h6.4v6.4h-6.4zM22.4 35.2h6.4v6.4h-6.4zM35.2 35.2h6.4v6.4h-6.4zM41.6 35.2h6.4v6.4h-6.4zM22.4 41.6h6.4v6.4h-6.4zM28.8 41.6h6.4v6.4h-6.4zM35.2 41.6h6.4v6.4h-6.4zM28.8 48h6.4v6.4h-6.4z"
      />
      <path className="fill-saffron" d="M28.8 28.8h6.4v6.4h-6.4z" />
    </svg>
  );
}
