import { type Currency, DEFAULT_RATES, type ExchangeRates, isCurrency } from '@lbeldi/shared';
import { cookies } from 'next/headers';
import { publicApi } from './api';

export const CURRENCY_COOKIE = 'lbeldi_currency';

export async function getDisplayCurrency(): Promise<Currency> {
  const value = (await cookies()).get(CURRENCY_COOKIE)?.value;
  return isCurrency(value) ? value : 'MAD';
}

/** Display rates and the payment mode, both served by GET /rates. */
export async function getShopSettings(): Promise<{
  rates: ExchangeRates;
  paymentProvider: string;
}> {
  try {
    const { rates, paymentProvider } = await publicApi.rates();
    return { rates, paymentProvider };
  } catch {
    return { rates: DEFAULT_RATES, paymentProvider: 'mock' };
  }
}
