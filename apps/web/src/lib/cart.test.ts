import { describe, expect, it } from 'vitest';
import { type CartLine, addLine, groupByCooperative, setQuantity, subtotalMad } from './cart';

const line = (id: string, coop = 'A', price = 1000, stock = 5): CartLine => ({
  productId: id,
  quantity: 1,
  title: { en: id },
  priceMad: price,
  cooperativeSlug: coop.toLowerCase(),
  cooperativeName: coop,
  stock,
});

describe('cart', () => {
  it('merges the same product and caps at stock', () => {
    let cart = addLine([], line('p1'));
    cart = addLine(cart, { ...line('p1'), quantity: 10 });
    expect(cart).toHaveLength(1);
    expect(cart[0].quantity).toBe(5);
  });

  it('removes a line when quantity drops to zero', () => {
    expect(setQuantity([line('p1')], 'p1', 0)).toEqual([]);
  });

  it('totals and groups by cooperative', () => {
    const cart = [line('p1', 'A', 1000), { ...line('p2', 'B', 2500), quantity: 2 }];
    expect(subtotalMad(cart)).toBe(6000);
    expect([...groupByCooperative(cart).keys()]).toEqual(['A', 'B']);
  });
});
