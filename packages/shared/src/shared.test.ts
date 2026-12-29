import { describe, expect, it } from 'vitest';
import {
  LOCALES,
  MESSAGES,
  errorMessageKey,
  PRODUCT_CATEGORIES,
  REGIONS,
  canTransition,
  checkoutSchema,
  convertFromMad,
  formatPrice,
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
