import type { Locale } from './locales';

/** Prices are stored in Moroccan dirham, in centimes (1 MAD = 100 centimes). */
export const BASE_CURRENCY = 'MAD' as const;

export const CURRENCIES = ['MAD', 'EUR', 'USD', 'GBP'] as const;
export type Currency = (typeof CURRENCIES)[number];

/** How many units of each currency one dirham buys. */
export type ExchangeRates = Record<Currency, number>;

/**
 * Indicative fallback rates for display only. The API serves the rates it is
 * configured with (see EXCHANGE_RATES in docs/configuration.md); checkout is
 * always charged in MAD by the payment provider unless configured otherwise.
 */
export const DEFAULT_RATES: ExchangeRates = {
  MAD: 1,
  EUR: 0.092,
  USD: 0.1,
  GBP: 0.079,
};

export function isCurrency(value: unknown): value is Currency {
  return typeof value === 'string' && (CURRENCIES as readonly string[]).includes(value);
}

/** Convert an amount in MAD centimes to minor units (cents) of another currency. */
export function convertFromMad(
  amountMadMinor: number,
  to: Currency,
  rates: ExchangeRates = DEFAULT_RATES,
): number {
  if (to === 'MAD') return amountMadMinor;
  const rate = rates[to];
  if (!(rate > 0)) throw new Error(`No exchange rate for ${to}`);
  return Math.round(amountMadMinor * rate);
}

const INTL_LOCALE: Record<Locale, string> = {
  en: 'en-GB',
  fr: 'fr-MA',
  es: 'es-ES',
  ar: 'ar-MA',
};

export function formatMoney(
  amountMinor: number,
  currency: Currency,
  locale: Locale = 'en',
): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountMinor / 100);
}

/** A total in whole dirhams, for dashboards: the cents of a month's sales tell nobody anything. */
export function formatTotal(amountMinor: number, locale: Locale = 'en'): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: 'currency',
    currency: 'MAD',
    maximumFractionDigits: 0,
  }).format(amountMinor / 100);
}

/** Reads a price typed in dirhams, with a point or a comma, into centimes. Null when it is not a price. */
export function parseDirhams(text: string): number | null {
  const typed = text.trim().replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(typed)) return null;
  return Math.round(Number(typed) * 100);
}

/** Format a MAD price in the buyer's chosen display currency. */
export function formatPrice(
  amountMadMinor: number,
  currency: Currency,
  locale: Locale = 'en',
  rates: ExchangeRates = DEFAULT_RATES,
): string {
  return formatMoney(convertFromMad(amountMadMinor, currency, rates), currency, locale);
}
