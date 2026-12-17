import { type Currency, DEFAULT_RATES, type ExchangeRates, isCurrency } from '@lbeldi/shared';
import { cookies } from 'next/headers';
import { publicApi } from './api';

export const CURRENCY_COOKIE = 'lbeldi_currency';

export async function getDisplayCurrency(): Promise<Currency> {
  const value = (await cookies()).get(CURRENCY_COOKIE)?.value;
  return isCurrency(value) ? value : 'MAD';
}

export async function getRates(): Promise<ExchangeRates> {
  try {
    return (await publicApi.rates()).rates;
  } catch {
    return DEFAULT_RATES;
  }
}
