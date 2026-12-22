import { DEFAULT_RATES, type ExchangeRates, isCurrency } from '@lbeldi/shared';

export type MailTransport = 'log' | 'smtp';
export type StorageDriver = 'local' | 's3';

/** S3-compatible object storage (AWS S3, Cloudflare R2, SeaweedFS…), used when the driver is "s3". */
export interface S3Config {
  bucket: string;
  region: string;
  /** Custom endpoint for S3-compatible services. Empty for AWS S3. */
  endpoint: string;
  /** Empty to use the default AWS credential chain (environment, instance role…). */
  accessKeyId: string;
  secretAccessKey: string;
  /** Path-style URLs (http://host/bucket/key), needed by most self-hosted services. */
  forcePathStyle: boolean;
  /** Public address where stored objects can be read, usually a CDN or the bucket's public URL. */
  publicUrl: string;
}

export interface AppConfig {
  port: number;
  jwtSecret: string;
  corsOrigins: string[];
  paymentProvider: string;
  webUrl: string;
  /** Public address of this API, used in payment provider callbacks and upload URLs. */
  apiPublicUrl: string;
  rates: ExchangeRates;
  /** Where uploaded images go: a local folder (served at /uploads) or S3-compatible storage. */
  storageDriver: StorageDriver;
  /** Folder for the local driver. Also served at /uploads for photos stored before a move to S3. */
  uploadDir: string;
  s3: S3Config;
  /** Largest accepted upload, in bytes. */
  uploadMaxBytes: number;
  mail: {
    transport: MailTransport;
    /** smtp(s)://user:pass@host:port, used when transport is "smtp". */
    smtpUrl: string;
    from: string;
  };
  /** Requests per minute per client, for all routes. */
  rateLimit: number;
  /** Requests per minute per client, for sign-in and registration. */
  authRateLimit: number;
  /** Express "trust proxy" setting, so rate limits see real client addresses behind a proxy. */
  trustProxy: string | number | boolean;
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

function positiveInt(raw: string | undefined, fallback: number): number {
  const value = Number(raw);
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

function parseTrustProxy(raw: string | undefined): string | number | boolean {
  if (raw === undefined || raw === '' || raw === 'false') return false;
  if (raw === 'true') return true;
  const hops = Number(raw);
  return Number.isInteger(hops) ? hops : raw;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const jwtSecret = env.JWT_SECRET ?? '';
  const production = env.NODE_ENV === 'production';
  if (production && (jwtSecret.length < 32 || jwtSecret === 'change-me-in-production')) {
    throw new Error('Set JWT_SECRET to a long random value in production.');
  }
  const port = Number(env.PORT ?? 4000);
  const transport = env.MAIL_TRANSPORT === 'smtp' ? 'smtp' : 'log';
  if (env.MAIL_TRANSPORT && !['log', 'smtp'].includes(env.MAIL_TRANSPORT)) {
    throw new Error(`Unknown MAIL_TRANSPORT "${env.MAIL_TRANSPORT}". Use "log" or "smtp".`);
  }
  if (transport === 'smtp' && !env.SMTP_URL) {
    throw new Error('Set SMTP_URL when MAIL_TRANSPORT=smtp.');
  }
  const storageDriver = env.STORAGE_DRIVER || 'local';
  if (storageDriver !== 'local' && storageDriver !== 's3') {
    throw new Error(`Unknown STORAGE_DRIVER "${storageDriver}". Use "local" or "s3".`);
  }
  if (storageDriver === 's3' && (!env.S3_BUCKET || !env.S3_PUBLIC_URL)) {
    throw new Error('Set S3_BUCKET and S3_PUBLIC_URL when STORAGE_DRIVER=s3.');
  }
  return {
    port,
    jwtSecret: jwtSecret || 'dev-only-secret',
    corsOrigins: (env.CORS_ORIGINS ?? 'http://localhost:3000,http://localhost:8081')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    paymentProvider: env.PAYMENT_PROVIDER ?? 'mock',
    webUrl: (env.WEB_URL ?? 'http://localhost:3000').replace(/\/$/, ''),
    apiPublicUrl: (env.API_PUBLIC_URL ?? `http://localhost:${port}`).replace(/\/$/, ''),
    rates: parseRates(env.EXCHANGE_RATES),
    storageDriver,
    uploadDir: env.UPLOAD_DIR || 'uploads',
    s3: {
      bucket: env.S3_BUCKET ?? '',
      region: env.S3_REGION || 'us-east-1',
      endpoint: env.S3_ENDPOINT ?? '',
      accessKeyId: env.S3_ACCESS_KEY_ID ?? '',
      secretAccessKey: env.S3_SECRET_ACCESS_KEY ?? '',
      forcePathStyle: env.S3_FORCE_PATH_STYLE === 'true',
      publicUrl: (env.S3_PUBLIC_URL ?? '').replace(/\/$/, ''),
    },
    uploadMaxBytes: positiveInt(env.UPLOAD_MAX_MB, 8) * 1024 * 1024,
    mail: {
      transport,
      smtpUrl: env.SMTP_URL ?? '',
      from: env.MAIL_FROM || 'Lbeldi <no-reply@lbeldi.localhost>',
    },
    rateLimit: positiveInt(env.RATE_LIMIT, 300),
    authRateLimit: positiveInt(env.AUTH_RATE_LIMIT, 10),
    trustProxy: parseTrustProxy(env.TRUST_PROXY),
  };
}

export const APP_CONFIG = Symbol('APP_CONFIG');
