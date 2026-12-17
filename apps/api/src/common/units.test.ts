import { describe, expect, it } from 'vitest';
import { parseRates } from '../config.js';
import { MockPaymentProvider } from '../payments/mock-payment.provider.js';
import { slugify, uniqueSlug } from './slug.js';

describe('slugify', () => {
  it('handles French accents and punctuation', () => {
    expect(slugify('Coopérative Féminine d’Argan')).toBe('cooperative-feminine-d-argan');
  });

  it('falls back when nothing usable is left (e.g. Arabic-only names)', () => {
    expect(slugify('تعاونية')).toMatch(/^item-[a-z0-9]+$/);
  });

  it('adds a suffix until the slug is free', async () => {
    const taken = new Set(['honey', 'honey-2']);
    expect(await uniqueSlug('honey', async (s) => taken.has(s))).toBe('honey-3');
  });
});

describe('parseRates', () => {
  it('reads configured rates and ignores bad entries', () => {
    const rates = parseRates('EUR:0.1, USD:abc, XYZ:2, MAD:5');
    expect(rates.EUR).toBe(0.1);
    expect(rates.USD).toBeGreaterThan(0);
    expect(rates.MAD).toBe(1);
  });
});

describe('MockPaymentProvider', () => {
  it('succeeds normally and fails for totals ending in 13 centimes', async () => {
    const provider = new MockPaymentProvider();
    const base = {
      currency: 'MAD' as const,
      description: 't',
      buyerEmail: 'a@b.c',
      buyerName: 'A',
      returnUrl: 'http://x',
      hostedPageUrl: 'http://x/pay',
      checkoutId: 'c',
    };
    const ok = await provider.createPayment({ ...base, amountMad: 10000 });
    const ko = await provider.createPayment({ ...base, amountMad: 10013 });
    expect(await provider.confirmPayment(ok.providerRef)).toBe('SUCCEEDED');
    expect(await provider.confirmPayment(ko.providerRef)).toBe('FAILED');
  });

  it('rejects malformed webhooks', async () => {
    const provider = new MockPaymentProvider();
    await expect(provider.parseWebhook({}, Buffer.from('{"nope":1}'))).rejects.toThrow();
  });
});
