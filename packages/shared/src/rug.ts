/**
 * The woven placeholders shown until a cooperative uploads a photo: the stepped lozenge of the logo,
 * repeated like the field of a rug, in the colours of natural dyes. The website draws them as SVG;
 * the mobile app shows the same tiles as pictures made by `pnpm icons`.
 */
export interface RugPalette {
  background: string;
  main: string;
  accent: string;
}

export const RUG_PALETTES: readonly RugPalette[] = [
  { background: '#9c1f45', main: '#f7e3e4', accent: '#f6b73c' }, // madder
  { background: '#2346a0', main: '#e4e9f7', accent: '#f6b73c' }, // indigo
  { background: '#f0ad33', main: '#7b1535', accent: '#fff3d9' }, // saffron
  { background: '#4f6128', main: '#eef1dc', accent: '#f6b73c' }, // olive
  { background: '#ece2dc', main: '#5b3a35', accent: '#9c1f45' }, // undyed wool
];

/** Which rings around the centre are woven in the accent and in the main colour. */
const MOTIFS = [
  { accent: [0], main: [2, 3, 7] },
  { accent: [0, 1], main: [3, 5, 7] },
  { accent: [3], main: [0, 1, 5, 6] },
] as const;

/** Knots along one side of a tile. */
export const RUG_TILE = 14;

export interface Rug extends RugPalette {
  /** Position in `rugVariants()`. */
  variant: number;
  /** SVG paths for one tile of RUG_TILE by RUG_TILE knots; the tile repeats seamlessly. */
  mainPath: string;
  accentPath: string;
}

function weave(rings: readonly number[]): string {
  let path = '';
  const half = RUG_TILE / 2;
  for (let y = 0; y < RUG_TILE; y++) {
    let run = 0;
    for (let x = 0; x <= RUG_TILE; x++) {
      const filled = x < RUG_TILE && rings.includes(Math.abs(x - half) + Math.abs(y - half));
      if (filled) run++;
      else if (run) {
        path += `M${x - run} ${y}h${run}v1h-${run}z`;
        run = 0;
      }
    }
  }
  return path;
}

function variant(index: number): Rug {
  const motif = MOTIFS[Math.floor(index / RUG_PALETTES.length)];
  return {
    ...RUG_PALETTES[index % RUG_PALETTES.length],
    variant: index,
    mainPath: weave(motif.main),
    accentPath: weave(motif.accent),
  };
}

/** Every combination of motif and palette. */
export function rugVariants(): Rug[] {
  return Array.from({ length: RUG_PALETTES.length * MOTIFS.length }, (_, i) => variant(i));
}

/** Always the same rug for the same id, so a cooperative keeps its pattern everywhere. */
export function rugFor(seed: string): Rug {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return variant(hash % (RUG_PALETTES.length * MOTIFS.length));
}
