import { apiAddress } from './address';

const BASE = apiAddress(process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000', __DEV__);
/** How long to wait for an answer before saying there is no connection, in milliseconds. */
const TIMEOUT = 20_000;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function call<T>(
  path: string,
  {
    method = 'GET',
    body,
    token,
    timeout = TIMEOUT,
  }: { method?: string; body?: unknown; token?: string | null; timeout?: number } = {},
): Promise<T> {
  const late = new AbortController();
  const timer = setTimeout(() => late.abort(), timeout);
  const file = body instanceof FormData;
  const res = await fetch(`${BASE}${path}`, {
    signal: late.signal,
    method,
    headers: {
      ...(body !== undefined && !file ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: file ? body : body !== undefined ? JSON.stringify(body) : undefined,
  }).finally(() => clearTimeout(timer));
  if (!res.ok) {
    let message = res.statusText;
    try {
      const data = (await res.json()) as { message?: string };
      if (data.message) message = String(data.message);
    } catch {
      /* not JSON */
    }
    throw new ApiError(res.status, message);
  }
  return (await res.json()) as T;
}
