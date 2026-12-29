import type { OrderStatus } from './catalog';
import type { CooperativeDto, OrderDto, ProductDto } from './types';

/** What a new cooperative does before its first sale, in order. */
export const SELLER_STEPS = ['profile', 'story', 'product', 'verified'] as const;
export type SellerStep = (typeof SELLER_STEPS)[number];

/** Which of those steps are done. The same rules on the website and in the phone app. */
export function sellerSteps(
  coop: Pick<CooperativeDto, 'city' | 'phone' | 'story' | 'status'>,
  products: Pick<ProductDto, 'status' | 'images'>[],
): Record<SellerStep, boolean> {
  return {
    profile: Boolean(coop.city && coop.phone),
    story: Object.values(coop.story).some((text) => text.trim()),
    product: products.some((p) => p.status === 'ACTIVE' && p.images.length > 0),
    verified: coop.status === 'VERIFIED',
  };
}

const PAID: readonly OrderStatus[] = ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
const TO_PREPARE: readonly OrderStatus[] = ['PAID', 'PROCESSING'];
/** Few enough that the next buyers may find nothing left. */
export const LOW_STOCK = 3;

/** What a cooperative looks at first: the work that waits, and how the month went. */
export function sellerSummary(orders: OrderDto[], products: ProductDto[], now = Date.now()) {
  const since = now - 30 * 86_400_000;
  const onSale = products.filter((p) => p.status === 'ACTIVE' && !p.hidden);
  return {
    toPrepare: orders.filter((o) => TO_PREPARE.includes(o.status)),
    salesMad: orders
      .filter((o) => PAID.includes(o.status) && Date.parse(o.createdAt) >= since)
      .reduce((sum, o) => sum + o.totalMad, 0),
    onSale: onSale.length,
    lowStock: onSale.filter((p) => p.stock <= LOW_STOCK),
  };
}
