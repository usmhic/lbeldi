import type {
  CooperativeStatus,
  OrderStatus,
  ProductCategory,
  ProductStatus,
  Region,
  Role,
} from './catalog';
import type { Currency, ExchangeRates } from './currency';
import type { LocalizedText } from './locales';
import type { Address } from './schemas';

export interface UserDto {
  id: string;
  email: string;
  name: string;
  role: Role;
  cooperativeId: string | null;
}

export interface AuthResponse {
  token: string;
  user: UserDto;
}

export interface StorySectionDto {
  id: string;
  position: number;
  title: LocalizedText;
  body: LocalizedText;
  imageUrl: string | null;
}

export interface CooperativeSummaryDto {
  id: string;
  slug: string;
  name: string;
  region: Region;
  city: string | null;
  tagline: LocalizedText;
  logoUrl: string | null;
  coverUrl: string | null;
  status: CooperativeStatus;
  verifiedAt: string | null;
  womenLed: boolean;
  memberCount: number | null;
  productCount: number;
}

export interface CooperativeDto extends CooperativeSummaryDto {
  foundedYear: number | null;
  story: LocalizedText;
  storySections: StorySectionDto[];
  certifications: string[];
  contactEmail: string | null;
  phone: string | null;
  reviewNote?: string | null;
  products?: ProductDto[];
}

export interface ProductDto {
  id: string;
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  howItsMade: LocalizedText;
  category: ProductCategory;
  priceMad: number;
  stock: number;
  weightGrams: number | null;
  images: string[];
  status: ProductStatus;
  cooperative: Pick<CooperativeSummaryDto, 'id' | 'slug' | 'name' | 'region' | 'status'>;
}

export interface OrderItemDto {
  productId: string;
  title: LocalizedText;
  unitPriceMad: number;
  quantity: number;
}

export interface OrderDto {
  id: string;
  reference: string;
  status: OrderStatus;
  totalMad: number;
  displayCurrency: Currency;
  shippingAddress: Address;
  trackingNumber: string | null;
  createdAt: string;
  cooperative: Pick<CooperativeSummaryDto, 'id' | 'slug' | 'name'>;
  buyer?: { name: string; email: string };
  items: OrderItemDto[];
}

export interface PaymentAction {
  /**
   * "redirect": send the buyer to url (a hosted payment page), then they come back to the return page.
   * "confirm": call the confirm endpoint straight away (mock/test provider only).
   */
  type: 'redirect' | 'confirm';
  url?: string;
}

export interface CheckoutResponse {
  checkoutId: string;
  provider: string;
  totalMad: number;
  orders: OrderDto[];
  payment: PaymentAction;
}

export interface RatesResponse {
  base: 'MAD';
  /** Which payment provider checkout uses ("mock" means test mode). */
  paymentProvider: string;
  rates: ExchangeRates;
  updatedAt: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface UploadResponse {
  /** Public address of the stored image (always WebP, at most 2000 px on its longest side). */
  url: string;
  width: number;
  height: number;
}

export interface HealthResponse {
  ok: boolean;
  database: 'up' | 'down';
  version: string;
}
