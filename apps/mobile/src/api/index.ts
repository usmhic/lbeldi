import type {
  AuthResponse,
  CheckoutInput,
  CheckoutResponse,
  CooperativeDto,
  CooperativeSummaryDto,
  OrderDto,
  OrderStatus,
  Paginated,
  ProductDto,
  RatesResponse,
  RegisterRequest,
} from '@lbeldi/shared';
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

async function call<T>(
  path: string,
  { method = 'GET', body, token }: { method?: string; body?: unknown; token?: string | null } = {},
): Promise<T> {
  const late = new AbortController();
  const timer = setTimeout(() => late.abort(), TIMEOUT);
  const res = await fetch(`${BASE}${path}`, {
    signal: late.signal,
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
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

export const api = {
  rates: () => call<RatesResponse>('/rates'),
  cooperatives: (region?: string) =>
    call<Paginated<CooperativeSummaryDto>>(`/cooperatives${region ? `?region=${region}` : ''}`),
  cooperative: (slug: string) => call<CooperativeDto>(`/cooperatives/${encodeURIComponent(slug)}`),
  products: (params: { category?: string; q?: string } = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter((e): e is [string, string] => Boolean(e[1])),
    ).toString();
    return call<Paginated<ProductDto>>(`/products${query ? `?${query}` : ''}`);
  },
  product: (id: string) => call<ProductDto>(`/products/${encodeURIComponent(id)}`),
  login: (email: string, password: string) =>
    call<AuthResponse>('/auth/login', { method: 'POST', body: { email, password } }),
  register: (body: RegisterRequest) =>
    call<AuthResponse>('/auth/register', { method: 'POST', body }),
  me: (token: string) => call<AuthResponse['user']>('/auth/me', { token }),
  checkout: (token: string, body: CheckoutInput) =>
    call<CheckoutResponse>('/checkout', { method: 'POST', body, token }),
  confirm: (token: string, id: string) =>
    call<{ status: string; orders: OrderDto[] }>(`/checkout/${id}/confirm`, {
      method: 'POST',
      token,
    }),
  orders: (token: string) => call<OrderDto[]>('/orders', { token }),
  coopOrders: (token: string) => call<OrderDto[]>('/me/orders', { token }),
  updateCoopOrder: (token: string, id: string, status: OrderStatus) =>
    call<OrderDto>(`/me/orders/${id}`, { method: 'PATCH', body: { status }, token }),
};
