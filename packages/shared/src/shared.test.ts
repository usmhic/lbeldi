import { describe, expect, it } from 'vitest';
import type { OrderDto, ProductDto } from './index';
import {
  LOCALES,
  MESSAGES,
  errorMessageKey,
  PRODUCT_CATEGORIES,
  REGIONS,
  sellerSteps,
  sellerSummary,
  canTransition,
  checkoutSchema,
  convertFromMad,
  formatPrice,
  formatTotal,
  parseDirhams,
  isRtl,
  localize,
  translate,
} from './index';

function keysOf(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    typeof v === 'string' ? [`${prefix}${k}`] : keysOf(v as object, `${prefix}${k}.`),
  );
}

describe('locales', () => {
  it('marks Arabic as right-to-left', () => {
    expect(isRtl('ar')).toBe(true);
    expect(isRtl('fr')).toBe(false);
  });

  it('falls back when a translation is missing', () => {
    expect(localize({ fr: 'Miel', ar: 'عسل' }, 'en')).toBe('Miel');
    expect(localize({ ar: 'عسل' }, 'fr')).toBe('عسل');
    expect(localize({ en: '  ', ar: 'عسل' }, 'en')).toBe('عسل');
    expect(localize(undefined, 'en')).toBe('');
  });

  it('has the same message keys in every language', () => {
    const base = keysOf(MESSAGES.en).sort();
    expect(keysOf(MESSAGES.fr).sort()).toEqual(base);
    expect(keysOf(MESSAGES.es).sort()).toEqual(base);
    expect(keysOf(MESSAGES.ar).sort()).toEqual(base);
  });

  it('explains failed requests in words', () => {
    expect(errorMessageKey({ status: 409 })).toBe('errors.changed');
    expect(errorMessageKey({ status: 409 }, { 409: 'errors.cartChanged' })).toBe(
      'errors.cartChanged',
    );
    expect(errorMessageKey({ status: 502 })).toBe('common.error');
    expect(errorMessageKey(new TypeError('Failed to fetch'))).toBe('errors.offline');
    for (const status of [400, 401, 403, 404, 409, 413, 429]) {
      const key = errorMessageKey({ status });
      expect(translate('ar', key), key).not.toBe(key);
    }
  });

  it('fills placeholders', () => {
    expect(translate('en', 'common.members', { count: 24 })).toBe('24 members');
    expect(translate('fr', 'common.founded', { year: 1998 })).toBe('Depuis 1998');
  });
});

describe('currency', () => {
  it('reads a typed price with a point or a comma, and nothing else', () => {
    expect(['45', ' 45.5 ', '45,50', '0'].map(parseDirhams)).toEqual([4500, 4550, 4550, 0]);
    expect(['', '4 5', '-3', '1.234', 'ten'].map(parseDirhams)).toEqual(Array(5).fill(null));
  });

  it('shows a total in whole dirhams', () => {
    expect(formatTotal(4166049).replace(/\s/g, ' ')).toBe('MAD 41,660');
  });

  it('keeps MAD amounts unchanged and converts others', () => {
    expect(convertFromMad(15000, 'MAD')).toBe(15000);
    expect(convertFromMad(10000, 'EUR', { MAD: 1, EUR: 0.09, USD: 0.1, GBP: 0.08 })).toBe(900);
  });

  it('formats a price in the display currency', () => {
    const formatted = formatPrice(25000, 'EUR', 'en', { MAD: 1, EUR: 0.1, USD: 0.1, GBP: 0.1 });
    expect(formatted).toContain('25.00');
    expect(formatted).toContain('€');
  });
});

describe('orders', () => {
  it('only allows forward status changes', () => {
    expect(canTransition('PAID', 'PROCESSING')).toBe(true);
    expect(canTransition('DELIVERED', 'PAID')).toBe(false);
    expect(canTransition('SHIPPED', 'CANCELLED')).toBe(false);
  });

  it('validates checkout input', () => {
    const ok = checkoutSchema.safeParse({
      items: [{ productId: 'p1', quantity: 2 }],
      shippingAddress: { fullName: 'A B', line1: '1 Rue', city: 'Agadir', country: 'MA' },
    });
    expect(ok.success).toBe(true);
    const bad = checkoutSchema.safeParse({ items: [], shippingAddress: {} });
    expect(bad.success).toBe(false);
  });
});

describe('product schemas', () => {
  it('does not fill defaults on partial updates', async () => {
    const { updateProductSchema } = await import('./schemas.js');
    expect(updateProductSchema.parse({ priceMad: 5000 })).toEqual({ priceMad: 5000 });
  });
});

describe('catalog labels', () => {
  it('names every product category and region in every language', () => {
    for (const locale of LOCALES) {
      const { categories, regions } = MESSAGES[locale] as unknown as Record<
        'categories' | 'regions',
        Record<string, string | undefined>
      >;
      for (const category of PRODUCT_CATEGORIES) {
        expect(categories[category], `categories.${category} in ${locale}`).toBeTruthy();
      }
      for (const region of REGIONS) {
        expect(regions[region], `regions.${region} in ${locale}`).toBeTruthy();
      }
    }
  });
});

describe('selling', () => {
  const product = (over: Partial<ProductDto>) =>
    ({ status: 'ACTIVE', images: ['a.webp'], stock: 9, hidden: false, ...over }) as ProductDto;

  it('knows what a new cooperative still has to do', () => {
    const fresh = { city: null, phone: null, story: {}, status: 'PENDING' as const };
    expect(Object.values(sellerSteps(fresh, []))).toEqual([false, false, false, false]);

    const ready = {
      city: 'Tiznit',
      phone: '0600000000',
      story: { ar: 'قصتنا' },
      status: 'VERIFIED',
    };
    expect(sellerSteps({ ...fresh, ...ready, status: 'VERIFIED' }, [product({})])).toEqual({
      profile: true,
      story: true,
      product: true,
      verified: true,
    });
    // A draft, or a product without a photo, does not count.
    expect(sellerSteps(fresh, [product({ status: 'DRAFT' })]).product).toBe(false);
    expect(sellerSteps(fresh, [product({ images: [] })]).product).toBe(false);
  });

  it('sums up the last 30 days and what waits', () => {
    const now = Date.parse('2026-06-30T12:00:00Z');
    const order = (status: string, createdAt: string) =>
      ({ status, createdAt, totalMad: 1000 }) as OrderDto;
    const summary = sellerSummary(
      [
        order('PAID', '2026-06-29T10:00:00Z'),
        order('DELIVERED', '2026-06-10T10:00:00Z'),
        order('CANCELLED', '2026-06-10T10:00:00Z'),
        order('DELIVERED', '2026-04-10T10:00:00Z'),
      ],
      [product({}), product({ stock: 2 }), product({ stock: 0, hidden: true })],
      now,
    );
    expect(summary.salesMad).toBe(2000);
    expect(summary.toPrepare).toHaveLength(1);
    expect(summary.onSale).toBe(2);
    expect(summary.lowStock).toHaveLength(1);
  });
});
