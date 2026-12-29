import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  type AdminCooperativeDto,
  type AdminUserDto,
  type CooperativeDto,
  type CooperativeStatus,
  type HideProductInput,
  type OrderDto,
  type OrderStatus,
  type Paginated,
  type ProductDto,
  type ProductStatus,
  type ReviewCooperativeInput,
  type Role,
  type UpdateOrderStatusInput,
  type UpdateUserInput,
  localize,
} from '@lbeldi/shared';
import type { AuthUser } from '../auth/auth.types.js';
import { toAdminUserDto, toCooperativeDto, toOrderDto, toProductDto } from '../common/mappers.js';
import { pageOf } from '../common/page.js';
import type { Prisma } from '../generated/prisma/client.js';
import { NotificationsService } from '../mail/notifications.service.js';
import { OrdersService } from '../orders/orders.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuditService } from './audit.service.js';
import { lateOrders } from './overview.service.js';

const PAGE_SIZE = 25;
const contains = (q: string) => ({ contains: q, mode: 'insensitive' as const });
const adminUserInclude = {
  cooperative: true,
  _count: { select: { orders: { where: { checkout: { paymentStatus: 'SUCCEEDED' } } } } },
} satisfies Prisma.UserInclude;

interface Search {
  q?: string;
  page?: number;
}

/** What admins can find and change. Every change leaves an entry in the activity log. */
@Injectable()
export class AdminService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(OrdersService) private readonly orderFlow: OrdersService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
  ) {}

  async cooperatives(query: {
    status?: CooperativeStatus;
    q?: string;
  }): Promise<AdminCooperativeDto[]> {
    const coops = await this.prisma.cooperative.findMany({
      where: {
        ...(query.status ? { status: query.status } : {}),
        ...(query.q
          ? { OR: [{ name: contains(query.q) }, { owner: { email: contains(query.q) } }] }
          : {}),
      },
      include: {
        storySections: true,
        _count: { select: { products: true } },
        owner: { select: { email: true, name: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
    return coops.map((c) => ({
      ...toCooperativeDto(c, { includePrivate: true }),
      owner: c.owner,
      createdAt: c.createdAt.toISOString(),
    }));
  }

  async reviewCooperative(
    admin: AuthUser,
    id: string,
    input: ReviewCooperativeInput,
  ): Promise<CooperativeDto> {
    const coop = await this.prisma.cooperative.findUnique({ where: { id } });
    if (!coop) throw new NotFoundException();
    const verifiedAt = {
      VERIFIED: new Date(),
      SUSPENDED: coop.verifiedAt,
      REJECTED: null,
    }[input.decision];
    const updated = await this.prisma.$transaction(async (tx) => {
      await this.audit.record(tx, admin, {
        action: `COOPERATIVE_${input.decision}`,
        targetType: 'cooperative',
        targetId: id,
        label: coop.name,
        note: input.note,
      });
      return tx.cooperative.update({
        where: { id },
        data: { status: input.decision, reviewNote: input.note ?? null, verifiedAt },
        include: { storySections: true, _count: { select: { products: true } } },
      });
    });
    if (coop.status !== input.decision) void this.notifications.cooperativeReviewed(id);
    return toCooperativeDto(updated, { includePrivate: true });
  }

  async users(
    query: Search & { role?: Role; suspended?: boolean },
  ): Promise<Paginated<AdminUserDto>> {
    const { skip, take, ...position } = pageOf(query.page, PAGE_SIZE);
    const where: Prisma.UserWhereInput = {
      ...(query.role ? { role: query.role } : {}),
      ...(query.suspended ? { suspendedAt: { not: null } } : {}),
      ...(query.q ? { OR: [{ name: contains(query.q) }, { email: contains(query.q) }] } : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        include: adminUserInclude,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      this.prisma.user.count({ where }),
    ]);
    return { items: items.map(toAdminUserDto), total, ...position };
  }

  async updateUser(admin: AuthUser, id: string, input: UpdateUserInput): Promise<AdminUserDto> {
    // This also means that at least one admin always remains.
    if (id === admin.id) throw new BadRequestException('You cannot change your own account here');
    const user = await this.prisma.user.findUnique({ where: { id }, include: adminUserInclude });
    if (!user) throw new NotFoundException();
    const suspends = input.suspended !== undefined && input.suspended !== Boolean(user.suspendedAt);
    const promotes = input.admin !== undefined && input.admin !== (user.role === 'ADMIN');
    const entry = {
      targetType: 'user' as const,
      targetId: id,
      label: user.email,
      note: input.note,
    };

    return this.prisma.$transaction(async (tx) => {
      const data: Prisma.UserUpdateInput = {};
      if (suspends) {
        data.suspendedAt = input.suspended ? new Date() : null;
        const action = input.suspended ? 'USER_SUSPENDED' : 'USER_RESTORED';
        await this.audit.record(tx, admin, { ...entry, action });
      }
      if (promotes) {
        // Whoever stops being an admin is what they were before.
        data.role = input.admin ? 'ADMIN' : user.cooperative ? 'COOP_OWNER' : 'BUYER';
        const action = input.admin ? 'ADMIN_GRANTED' : 'ADMIN_REVOKED';
        await this.audit.record(tx, admin, { ...entry, action });
      }
      return toAdminUserDto(
        await tx.user.update({ where: { id }, data, include: adminUserInclude }),
      );
    });
  }

  async products(
    query: Search & { status?: ProductStatus; hidden?: boolean },
  ): Promise<Paginated<ProductDto>> {
    const { skip, take, ...position } = pageOf(query.page, PAGE_SIZE);
    const where: Prisma.ProductWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.hidden ? { hiddenAt: { not: null } } : {}),
      ...(query.q
        ? {
            OR: [
              { cooperative: { name: contains(query.q) } },
              ...['en', 'fr', 'es', 'ar'].map((locale) => ({
                title: { path: [locale], string_contains: query.q, mode: 'insensitive' as const },
              })),
            ],
          }
        : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: { cooperative: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      this.prisma.product.count({ where }),
    ]);
    return { items: items.map(toProductDto), total, ...position };
  }

  async hideProduct(admin: AuthUser, id: string, input: HideProductInput): Promise<ProductDto> {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new NotFoundException();
    return this.prisma.$transaction(async (tx) => {
      await this.audit.record(tx, admin, {
        action: input.hidden ? 'PRODUCT_HIDDEN' : 'PRODUCT_SHOWN',
        targetType: 'product',
        targetId: id,
        label: localize(product.title as object, 'fr'),
        note: input.reason,
      });
      const updated = await tx.product.update({
        where: { id },
        data: {
          hiddenAt: input.hidden ? new Date() : null,
          hiddenReason: input.hidden ? input.reason || null : null,
        },
        include: { cooperative: true },
      });
      return toProductDto(updated);
    });
  }

  async orders(
    query: Search & { status?: OrderStatus; late?: boolean },
  ): Promise<Paginated<OrderDto>> {
    const { skip, take, ...position } = pageOf(query.page, PAGE_SIZE);
    const where: Prisma.OrderWhereInput = {
      ...(query.late ? lateOrders() : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.q
        ? {
            OR: [
              { reference: contains(query.q) },
              { buyer: { email: contains(query.q) } },
              { cooperative: { name: contains(query.q) } },
            ],
          }
        : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: {
          items: true,
          cooperative: true,
          buyer: { select: { name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      this.prisma.order.count({ where }),
    ]);
    return { items: items.map(toOrderDto), total, ...position };
  }

  /** The same steps as the cooperative's own, for when it cannot take them itself. */
  async moveOrder(admin: AuthUser, id: string, input: UpdateOrderStatusInput): Promise<OrderDto> {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException();
    return this.orderFlow.move(id, input, (tx) =>
      this.audit.record(tx, admin, {
        action: 'ORDER_MOVED',
        targetType: 'order',
        targetId: id,
        label: order.reference,
        note: input.status,
      }),
    );
  }
}
