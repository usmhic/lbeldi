import type {
  AuthResponse,
  CheckoutInput,
  CheckoutResponse,
  CooperativeDto,
  CooperativeSummaryDto,
  OrderDto,
  Paginated,
  ProductDto,
  RatesResponse,
  RegisterRequest,
} from '@lbeldi/shared';
import { call } from './call';

export { ApiError } from './call';
export { coopApi } from './coop';

/** What everyone can do. `coopApi` holds what only a cooperative can. */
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
};
