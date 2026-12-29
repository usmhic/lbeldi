import type {
  CooperativeDto,
  OpenCooperativeInput,
  OrderDto,
  ProductDto,
  UpdateCooperativeInput,
  UpdateOrderStatusInput,
  UpdateProductInput,
  UploadResponse,
} from '@lbeldi/shared';
import type { Photo } from '@/device/photos';
import { call } from './call';

/** A photo takes its time on a mobile connection in the mountains. */
const UPLOAD_TIMEOUT = 90_000;

/** What a cooperative does with its own page, products and orders. */
export const coopApi = {
  open: (token: string, body: OpenCooperativeInput) =>
    call<CooperativeDto>('/me/cooperative', { method: 'POST', body, token }),
  get: (token: string) => call<CooperativeDto>('/me/cooperative', { token }),
  update: (token: string, body: UpdateCooperativeInput) =>
    call<CooperativeDto>('/me/cooperative', { method: 'PATCH', body, token }),
  products: (token: string) => call<ProductDto[]>('/me/products', { token }),
  /** One of them, on sale or not. */
  product: (token: string, id: string) =>
    call<ProductDto>(`/products/${encodeURIComponent(id)}`, { token }),
  createProduct: (token: string, body: UpdateProductInput) =>
    call<ProductDto>('/me/products', { method: 'POST', body, token }),
  updateProduct: (token: string, id: string, body: UpdateProductInput) =>
    call<ProductDto>(`/me/products/${id}`, { method: 'PATCH', body, token }),
  deleteProduct: (token: string, id: string) =>
    call<unknown>(`/me/products/${id}`, { method: 'DELETE', token }),
  orders: (token: string) => call<OrderDto[]>('/me/orders', { token }),
  updateOrder: (token: string, id: string, body: UpdateOrderStatusInput) =>
    call<OrderDto>(`/me/orders/${id}`, { method: 'PATCH', body, token }),
  upload: (token: string, photo: Photo) => {
    const body = new FormData();
    body.append('file', photo);
    return call<UploadResponse>('/uploads', {
      method: 'POST',
      body,
      token,
      timeout: UPLOAD_TIMEOUT,
    });
  },
};
