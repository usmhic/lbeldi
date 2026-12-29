import type {
  Address,
  AdminUserDto,
  AuditAction,
  AuditEntryDto,
  CooperativeDto,
  CooperativeSummaryDto,
  LocalizedText,
  OrderDto,
  ProductDto,
  Region,
  UserDto,
  ProductCategory,
  Currency,
} from '@lbeldi/shared';
import type {
  AuditEntry,
  Cooperative,
  Order,
  OrderItem,
  Product,
  StorySection,
  User,
} from '../generated/prisma/client.js';

const text = (value: unknown): LocalizedText =>
  value && typeof value === 'object' ? (value as LocalizedText) : {};

export function toUserDto(user: User & { cooperative?: { id: string } | null }): UserDto {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    cooperativeId: user.cooperative?.id ?? null,
  };
}

export function toAdminUserDto(
  user: User & { cooperative: Cooperative | null; _count: { orders: number } },
): AdminUserDto {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
    suspendedAt: user.suspendedAt?.toISOString() ?? null,
    orderCount: user._count.orders,
    cooperative: user.cooperative && {
      id: user.cooperative.id,
      slug: user.cooperative.slug,
      name: user.cooperative.name,
      status: user.cooperative.status,
    },
  };
}

export function toAuditEntryDto(entry: AuditEntry): AuditEntryDto {
  return {
    id: entry.id,
    action: entry.action as AuditAction,
    actorEmail: entry.actorEmail,
    label: entry.label,
    note: entry.note,
    createdAt: entry.createdAt.toISOString(),
  };
}

export function toCooperativeSummary(
  coop: Cooperative & { _count?: { products: number } },
): CooperativeSummaryDto {
  return {
    id: coop.id,
    slug: coop.slug,
    name: coop.name,
    region: coop.region as Region,
    city: coop.city,
    tagline: text(coop.tagline),
    logoUrl: coop.logoUrl,
    coverUrl: coop.coverUrl,
    status: coop.status,
    verifiedAt: coop.verifiedAt?.toISOString() ?? null,
    womenLed: coop.womenLed,
    memberCount: coop.memberCount,
    productCount: coop._count?.products ?? 0,
  };
}

export function toCooperativeDto(
  coop: Cooperative & {
    _count?: { products: number };
    storySections?: StorySection[];
    products?: (Product & { cooperative: Cooperative })[];
  },
  options: { includePrivate?: boolean } = {},
): CooperativeDto {
  return {
    ...toCooperativeSummary(coop),
    foundedYear: coop.foundedYear,
    story: text(coop.story),
    storySections: (coop.storySections ?? [])
      .sort((a, b) => a.position - b.position)
      .map((s) => ({
        id: s.id,
        position: s.position,
        title: text(s.title),
        body: text(s.body),
        imageUrl: s.imageUrl,
      })),
    certifications: coop.certifications,
    contactEmail: coop.contactEmail,
    phone: coop.phone,
    ...(options.includePrivate ? { reviewNote: coop.reviewNote } : {}),
    ...(coop.products ? { products: coop.products.map(toProductDto) } : {}),
  };
}

export function toProductDto(product: Product & { cooperative: Cooperative }): ProductDto {
  return {
    id: product.id,
    slug: product.slug,
    title: text(product.title),
    description: text(product.description),
    howItsMade: text(product.howItsMade),
    category: product.category as ProductCategory,
    priceMad: product.priceMad,
    stock: product.stock,
    weightGrams: product.weightGrams,
    images: product.images,
    status: product.status,
    hidden: product.hiddenAt !== null,
    hiddenReason: product.hiddenAt ? product.hiddenReason : null,
    cooperative: {
      id: product.cooperative.id,
      slug: product.cooperative.slug,
      name: product.cooperative.name,
      region: product.cooperative.region as Region,
      status: product.cooperative.status,
    },
  };
}

export function toOrderDto(
  order: Order & {
    items: OrderItem[];
    cooperative: Cooperative;
    buyer?: Pick<User, 'name' | 'email'>;
  },
): OrderDto {
  return {
    id: order.id,
    reference: order.reference,
    status: order.status,
    totalMad: order.totalMad,
    displayCurrency: order.displayCurrency as Currency,
    shippingAddress: order.shippingAddress as unknown as Address,
    trackingNumber: order.trackingNumber,
    createdAt: order.createdAt.toISOString(),
    cooperative: {
      id: order.cooperative.id,
      slug: order.cooperative.slug,
      name: order.cooperative.name,
    },
    ...(order.buyer ? { buyer: { name: order.buyer.name, email: order.buyer.email } } : {}),
    items: order.items.map((i) => ({
      productId: i.productId,
      title: text(i.title),
      unitPriceMad: i.unitPriceMad,
      quantity: i.quantity,
    })),
  };
}
