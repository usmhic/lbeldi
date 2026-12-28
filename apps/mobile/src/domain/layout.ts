/** The widest a page of text and forms gets; longer lines are tiring to read. */
const PAGE = 640;
/** The widest a list of cards gets, on the largest tablets. */
const LIST = 1120;
const GUTTER = 16;
export const GAP = 14;

/** The narrowest a card may be before a list drops a column, and how many fit at least and at most. */
const CARDS = {
  /** A cooperative or an order. */
  wide: { width: 330, least: 1, most: 3 },
  /** A product. */
  small: { width: 170, least: 2, most: 5 },
};

export type CardSize = keyof typeof CARDS;

/**
 * How pages use a window: as wide as the phone, and centred on tablets, foldables and phones on their
 * side, where lists show more cards side by side. `inset` is what the notch takes from the sides.
 */
export function layoutFor(width: number, inset = 0) {
  const fit = (content: number) => {
    const maxWidth = content + 2 * GUTTER;
    // What is already free beside a centred page counts towards the notch.
    const beside = Math.max(0, (width - maxWidth) / 2);
    return { maxWidth, paddingHorizontal: Math.max(GUTTER, inset - beside) };
  };
  const list = fit(LIST);
  const room = Math.min(width, list.maxWidth) - 2 * list.paddingHorizontal;
  const columns = (size: CardSize) => {
    const card = CARDS[size];
    const fitting = Math.floor((room + GAP) / (card.width + GAP));
    return Math.min(card.most, Math.max(card.least, fitting));
  };
  return { page: fit(PAGE), list, columns };
}

/** Fills up the last row, so a lonely card stays as wide as the ones above it. */
export function inRows<T>(items: readonly T[], columns: number): (T | null)[] {
  const missing = (columns - (items.length % columns)) % columns;
  return [...items, ...Array<null>(missing).fill(null)];
}
