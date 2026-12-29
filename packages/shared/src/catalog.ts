export const PRODUCT_CATEGORIES = [
  'argan',
  'cosmetics',
  'food',
  'honey',
  'spices',
  'olive-oil',
  'textiles',
  'rugs',
  'pottery',
  'crafts',
] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

/** The twelve administrative regions of Morocco. */
export const REGIONS = [
  'tanger-tetouan-al-hoceima',
  'oriental',
  'fes-meknes',
  'rabat-sale-kenitra',
  'beni-mellal-khenifra',
  'casablanca-settat',
  'marrakech-safi',
  'draa-tafilalet',
  'souss-massa',
  'guelmim-oued-noun',
  'laayoune-sakia-el-hamra',
  'dakhla-oued-ed-dahab',
] as const;
export type Region = (typeof REGIONS)[number];

export const ROLES = ['BUYER', 'COOP_OWNER', 'ADMIN'] as const;
export type Role = (typeof ROLES)[number];

/** What an admin did, as the activity log records it. */
export const AUDIT_ACTIONS = [
  'COOPERATIVE_VERIFIED',
  'COOPERATIVE_REJECTED',
  'COOPERATIVE_SUSPENDED',
  'USER_SUSPENDED',
  'USER_RESTORED',
  'ADMIN_GRANTED',
  'ADMIN_REVOKED',
  'PRODUCT_HIDDEN',
  'PRODUCT_SHOWN',
  'ORDER_MOVED',
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export const COOPERATIVE_STATUSES = ['PENDING', 'VERIFIED', 'REJECTED', 'SUSPENDED'] as const;
export type CooperativeStatus = (typeof COOPERATIVE_STATUSES)[number];

export const PRODUCT_STATUSES = ['DRAFT', 'ACTIVE', 'ARCHIVED'] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const ORDER_STATUSES = [
  'PENDING_PAYMENT',
  'PAID',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Which order status changes a cooperative may make. */
export const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING_PAYMENT: ['CANCELLED'],
  PAID: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_TRANSITIONS[from].includes(to);
}
