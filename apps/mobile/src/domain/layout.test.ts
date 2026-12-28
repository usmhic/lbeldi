import { describe, expect, it } from 'vitest';
import { inRows, layoutFor } from './layout';

describe('layoutFor', () => {
  it.each([
    ['a small phone', 320, 0, 1, 2],
    ['a large phone', 440, 0, 1, 2],
    ['a phone on its side', 852, 59, 2, 4],
    ['a tablet', 768, 0, 2, 4],
    ['a large tablet on its side', 1366, 0, 3, 5],
  ])('shows as many cards as fit on %s', (_name, width, inset, wide, small) => {
    const { columns } = layoutFor(width, inset);
    expect([columns('wide'), columns('small')]).toEqual([wide, small]);
  });

  it('puts a picture beside its text once both have room', () => {
    expect(layoutFor(440).beside).toBeUndefined();
    expect(layoutFor(852, 59).beside).toBe(353);
    expect(layoutFor(1366).beside).toBe(546);
  });

  it('keeps text narrow enough to read on wide screens', () => {
    expect(layoutFor(1366).page.maxWidth).toBeLessThan(700);
  });

  it('keeps clear of the notch, counting the room beside a centred page', () => {
    expect(layoutFor(667, 44).page.paddingHorizontal).toBe(44);
    expect(layoutFor(852, 59).page.paddingHorizontal).toBe(16);
    expect(layoutFor(852, 59).list.paddingHorizontal).toBe(59);
  });
});

describe('inRows', () => {
  it('fills the last row', () => {
    expect(inRows([1, 2, 3], 2)).toEqual([1, 2, 3, null]);
    expect(inRows([1, 2], 2)).toEqual([1, 2]);
    expect(inRows([], 3)).toEqual([]);
  });
});
