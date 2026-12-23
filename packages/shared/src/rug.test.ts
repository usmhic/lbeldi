import { describe, expect, it } from 'vitest';
import { RUG_TILE, rugFor, rugVariants } from './rug';

describe('rugFor', () => {
  it('gives an id the same rug every time', () => {
    expect(rugFor('tissage-azilal')).toEqual(rugFor('tissage-azilal'));
  });

  it('returns one of the listed variants, and uses more than one of them', () => {
    const variants = rugVariants();
    const rugs = Array.from({ length: 50 }, (_, i) => rugFor(`cooperative-${i}`));
    for (const rug of rugs) expect(rug).toEqual(variants[rug.variant]);
    expect(new Set(rugs.map((r) => r.variant)).size).toBeGreaterThan(5);
  });

  it('keeps every knot inside the tile and weaves both colours', () => {
    for (const rug of rugVariants()) {
      for (const path of [rug.mainPath, rug.accentPath]) {
        const runs = [...path.matchAll(/M(\d+) (\d+)h(\d+)/g)].map((m) => m.slice(1).map(Number));
        expect(runs.length).toBeGreaterThan(0);
        for (const [x, y, width] of runs) {
          expect(x + width).toBeLessThanOrEqual(RUG_TILE);
          expect(y).toBeLessThan(RUG_TILE);
        }
      }
    }
  });
});
