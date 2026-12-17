import { DEFAULT_RATES, type ExchangeRates, isCurrency } from '@lbeldi/shared';

export interface AppConfig {
  port: number;
  jwtSecret: string;
  corsOrigins: string[];
  paymentProvider: string;
  webUrl: string;
  /** Public address of this API, used in payment provider callbacks. */
  apiPublicUrl: string;
  rates: ExchangeRates;
}

export function parseRates(raw: string | undefined): ExchangeRates {
  const rates: ExchangeRates = { ...DEFAULT_RATES };
  if (!raw) return rates;
  for (const pair of raw.split(',')) {
    const [code, value] = pair.split(':').map((s) => s.trim());
    const rate = Number(value);
    if (isCurrency(code) && code !== 'MAD' && rate > 0) rates[code] = rate;
  }
  return rates;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const jwtSecret = env.JWT_SECRET ?? '';
  if (
    env.NODE_ENV === 'production' &&
    (jwtSecret.length < 32 || jwtSecret === 'change-me-in-production')
  ) {
    throw new Error('Set JWT_SECRET to a long random value in production.');
  }
  return {
    port: Number(env.PORT ?? 4000),
    jwtSecret: jwtSecret || 'dev-only-secret',
    corsOrigins: (env.CORS_ORIGINS ?? 'http://localhost:3000,http://localhost:8081')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    paymentProvider: env.PAYMENT_PROVIDER ?? 'mock',
    webUrl: env.WEB_URL ?? 'http://localhost:3000',
    apiPublicUrl: env.API_PUBLIC_URL ?? `http://localhost:${env.PORT ?? 4000}`,
    rates: parseRates(env.EXCHANGE_RATES),
  };
}

export const APP_CONFIG = Symbol('APP_CONFIG');
