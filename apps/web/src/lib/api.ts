import type {
  AdminCooperativeDto,
  AdminOverviewDto,
  AdminUserDto,
  AuditEntryDto,
  AuthResponse,
  CheckoutInput,
  CheckoutResponse,
  CooperativeDto,
  CooperativeSummaryDto,
  HideProductInput,
  LoginInput,
  OpenCooperativeInput,
  OrderDto,
  Paginated,
  ProductDto,
  ProductInput,
  RatesResponse,
  RegisterInput,
  ReviewCooperativeInput,
  UpdateCooperativeInput,
  UpdateOrderStatusInput,
  UpdateProductInput,
  UpdateUserInput,
  UploadResponse,
  UserDto,
} from '@lbeldi/shared';

declare global {
  interface Window {
    /** Set by the root layout from PUBLIC_API_URL, so one build works at any address. */
    __LBELDI_API_URL__?: string;
  }
}

/** Where browsers reach the API. Read on the server at request time. */
export function publicApiUrl(): string {
  return process.env.PUBLIC_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
}

function apiBase(): string {
  if (typeof window === 'undefined') return process.env.API_URL ?? publicApiUrl();
  return window.__LBELDI_API_URL__ ?? publicApiUrl();
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

type Options = {
  method?: string;
  body?: unknown;
  token?: string | null;
  revalidate?: number | false;
};

export async function api<T>(
  path: string,
  { method = 'GET', body, token, revalidate = false }: Options = {},
): Promise<T> {
  const res = await fetch(`${apiBase()}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...(method === 'GET' && revalidate !== false
      ? { next: { revalidate } }
      : { cache: 'no-store' as const }),
  });
  if (!res.ok) {
    let message = res.statusText;
    try {
      const data = (await res.json()) as { message?: string | string[] };
      if (data.message)
        message = Array.isArray(data.message) ? data.message.join(', ') : data.message;
    } catch {
      /* not JSON */
    }
    throw new ApiError(res.status, message);
  }
  return (await res.json()) as T;
}

const qs = (params: Record<string, string | undefined>) => {
  const search = new URLSearchParams(
    Object.entries(params).filter((e): e is [string, string] => Boolean(e[1])),
  );
  const s = search.toString();
  return s ? `?${s}` : '';
};

export const publicApi = {
  rates: () => api<RatesResponse>('/rates', { revalidate: 3600 }),
  cooperatives: (params: { region?: string; q?: string; page?: string } = {}) =>
    api<Paginated<CooperativeSummaryDto>>(`/cooperatives${qs(params)}`, { revalidate: 60 }),
  cooperative: (slug: string, token?: string | null) =>
    api<CooperativeDto>(`/cooperatives/${encodeURIComponent(slug)}`, {
      token,
      revalidate: token ? false : 60,
    }),
  products: (
    params: {
      q?: string;
      category?: string;
      cooperative?: string;
      region?: string;
      page?: string;
    } = {},
  ) => api<Paginated<ProductDto>>(`/products${qs(params)}`, { revalidate: 60 }),
  product: (id: string) =>
    api<ProductDto>(`/products/${encodeURIComponent(id)}`, { revalidate: 60 }),
};

export const authApi = {
  login: (body: LoginInput) => api<AuthResponse>('/auth/login', { method: 'POST', body }),
  register: (body: RegisterInput) => api<AuthResponse>('/auth/register', { method: 'POST', body }),
  me: (token: string) => api<UserDto>('/auth/me', { token }),
};

export const buyerApi = {
  checkout: (token: string, body: CheckoutInput) =>
    api<CheckoutResponse>('/checkout', { method: 'POST', body, token }),
  confirm: (token: string, id: string) =>
    api<{ status: string; orders: OrderDto[] }>(`/checkout/${id}/confirm`, {
      method: 'POST',
      token,
    }),
  orders: (token: string) => api<OrderDto[]>('/orders', { token }),
};

/** Sends one image as multipart form data; the API resizes it and strips its metadata. */
export async function uploadImage(token: string, file: File): Promise<UploadResponse> {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`${apiBase()}/uploads`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  if (!res.ok) {
    let message = res.status === 413 ? 'File too large' : res.statusText;
    try {
      const data = (await res.json()) as { message?: string };
      if (data.message) message = data.message;
    } catch {
      /* not JSON */
    }
    throw new ApiError(res.status, message);
  }
  return (await res.json()) as UploadResponse;
}

export const coopApi = {
  open: (token: string, body: OpenCooperativeInput) =>
    api<CooperativeDto>('/me/cooperative', { method: 'POST', body, token }),
  get: (token: string) => api<CooperativeDto>('/me/cooperative', { token }),
  update: (token: string, body: UpdateCooperativeInput) =>
    api<CooperativeDto>('/me/cooperative', { method: 'PATCH', body, token }),
  products: (token: string) => api<ProductDto[]>('/me/products', { token }),
  createProduct: (token: string, body: ProductInput) =>
    api<ProductDto>('/me/products', { method: 'POST', body, token }),
  updateProduct: (token: string, id: string, body: UpdateProductInput) =>
    api<ProductDto>(`/me/products/${id}`, { method: 'PATCH', body, token }),
  deleteProduct: (token: string, id: string) =>
    api<{ archived: boolean }>(`/me/products/${id}`, { method: 'DELETE', token }),
  orders: (token: string) => api<OrderDto[]>('/me/orders', { token }),
  updateOrder: (token: string, id: string, body: UpdateOrderStatusInput) =>
    api<OrderDto>(`/me/orders/${id}`, { method: 'PATCH', body, token }),
};

type Filters = Record<string, string | undefined>;

export const adminApi = {
  overview: (token: string) => api<AdminOverviewDto>('/admin/overview', { token }),
  cooperatives: (token: string, filters: Filters) =>
    api<AdminCooperativeDto[]>(`/admin/cooperatives${qs(filters)}`, { token }),
  review: (token: string, id: string, body: ReviewCooperativeInput) =>
    api<CooperativeDto>(`/admin/cooperatives/${id}/review`, { method: 'POST', body, token }),
  users: (token: string, filters: Filters) =>
    api<Paginated<AdminUserDto>>(`/admin/users${qs(filters)}`, { token }),
  updateUser: (token: string, id: string, body: UpdateUserInput) =>
    api<AdminUserDto>(`/admin/users/${id}`, { method: 'PATCH', body, token }),
  products: (token: string, filters: Filters) =>
    api<Paginated<ProductDto>>(`/admin/products${qs(filters)}`, { token }),
  hideProduct: (token: string, id: string, body: HideProductInput) =>
    api<ProductDto>(`/admin/products/${id}`, { method: 'PATCH', body, token }),
  orders: (token: string, filters: Filters) =>
    api<Paginated<OrderDto>>(`/admin/orders${qs(filters)}`, { token }),
  moveOrder: (token: string, id: string, body: UpdateOrderStatusInput) =>
    api<OrderDto>(`/admin/orders/${id}`, { method: 'PATCH', body, token }),
  activity: (token: string, filters: Filters) =>
    api<Paginated<AuditEntryDto>>(`/admin/activity${qs(filters)}`, { token }),
};
