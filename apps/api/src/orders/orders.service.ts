import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  type CheckoutInput,
  type CheckoutResponse,
  type Locale,
  type OrderDto,
  type OrderStatus,
  type UpdateOrderStatusInput,
  canTransition,
  localize,
} from '@lbeldi/shared';
import type { AuthUser } from '../auth/auth.types.js';
import { toOrderDto } from '../common/mappers.js';
import { APP_CONFIG, type AppConfig } from '../config.js';
import type { Prisma } from '../generated/prisma/client.js';
import {
  type CreatePaymentRequest,
  type HostedForm,
  PAYMENT_PROVIDER,
  type PaymentOutcome,
  type PaymentProvider,
} from '../payments/payment-provider.js';
import { NotificationsService } from '../mail/notifications.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

const orderInclude = { items: true, cooperative: true } satisfies Prisma.OrderInclude;

function orderReference(): string {
  return `LB-${randomBytes(4).toString('hex').toUpperCase()}`;
}

@Injectable()
export class OrdersService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(PAYMENT_PROVIDER) private readonly payments: PaymentProvider,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
  ) {}

  /**
   * Turns a cart into one order per cooperative and starts a single payment.
   * Stock is reserved now and released if the payment fails or the order is cancelled.
   */
  async checkout(user: AuthUser, input: CheckoutInput): Promise<CheckoutResponse> {
    const quantities = new Map<string, number>();
    for (const item of input.items)
      quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);

    const products = await this.prisma.product.findMany({
      where: { id: { in: [...quantities.keys()] } },
      include: { cooperative: true },
    });
    if (products.length !== quantities.size)
      throw new ConflictException('Some products no longer exist');
    for (const p of products) {
      if (p.status !== 'ACTIVE' || p.hiddenAt || p.cooperative.status !== 'VERIFIED') {
        throw new ConflictException(`"${localize(p.title as object, 'en')}" is not available`);
      }
    }

    const byCoop = new Map<string, typeof products>();
    for (const p of products)
      byCoop.set(p.cooperativeId, [...(byCoop.get(p.cooperativeId) ?? []), p]);
    const totalMad = products.reduce((sum, p) => sum + p.priceMad * quantities.get(p.id)!, 0);
    const buyer = await this.prisma.user.findUniqueOrThrow({ where: { id: user.id } });

    const checkout = await this.prisma.$transaction(async (tx) => {
      for (const p of products) {
        const qty = quantities.get(p.id)!;
        const reserved = await tx.product.updateMany({
          where: { id: p.id, stock: { gte: qty } },
          data: { stock: { decrement: qty } },
        });
        if (reserved.count === 0) {
          throw new ConflictException(
            `Not enough stock for "${localize(p.title as object, 'en')}"`,
          );
        }
      }
      const created = await tx.checkout.create({
        data: {
          buyerId: user.id,
          totalMad,
          displayCurrency: input.displayCurrency,
          locale: input.locale ?? buyer.locale,
          provider: this.payments.name,
        },
      });
      for (const [cooperativeId, items] of byCoop) {
        await tx.order.create({
          data: {
            reference: orderReference(),
            checkoutId: created.id,
            buyerId: user.id,
            cooperativeId,
            displayCurrency: input.displayCurrency,
            shippingAddress: input.shippingAddress,
            totalMad: items.reduce((sum, p) => sum + p.priceMad * quantities.get(p.id)!, 0),
            items: {
              create: items.map((p) => ({
                productId: p.id,
                title: p.title as Prisma.InputJsonValue,
                unitPriceMad: p.priceMad,
                quantity: quantities.get(p.id)!,
              })),
            },
          },
        });
      }
      return created;
    });

    const payment = await this.payments.createPayment(
      this.paymentRequest(checkout.id, totalMad, buyer, input.locale),
    );
    await this.prisma.checkout.update({
      where: { id: checkout.id },
      data: { providerRef: payment.providerRef },
    });

    const orders = await this.prisma.order.findMany({
      where: { checkoutId: checkout.id },
      include: orderInclude,
    });
    return {
      checkoutId: checkout.id,
      provider: this.payments.name,
      totalMad,
      orders: orders.map(toOrderDto),
      payment: payment.action,
    };
  }

  private paymentRequest(
    checkoutId: string,
    amountMad: number,
    buyer: { email: string; name: string },
    locale: Locale | undefined,
  ): CreatePaymentRequest {
    const lang = locale ?? 'fr';
    const api = this.config.apiPublicUrl.replace(/\/$/, '');
    return {
      checkoutId,
      amountMad,
      currency: 'MAD',
      description: `Lbeldi order ${checkoutId}`,
      buyerEmail: buyer.email,
      buyerName: buyer.name,
      locale,
      returnUrl: `${this.config.webUrl}/checkout/return?checkout=${checkoutId}`,
      hostedPageUrl: `${api}/payments/${this.payments.name}/pay/${checkoutId}?lang=${lang}&sig=${this.sign(checkoutId, lang)}`,
    };
  }

  /** Links to the hosted payment page carry a signature so they can't be built for other checkouts. */
  private sign(checkoutId: string, lang: string): string {
    return createHmac('sha256', this.config.jwtSecret)
      .update(`pay:${checkoutId}:${lang}`)
      .digest('base64url');
  }

  /** The signed form that sends the buyer's browser to the provider's payment page. */
  async hostedForm(checkoutId: string, lang: string, sig: string): Promise<HostedForm> {
    const expected = Buffer.from(this.sign(checkoutId, lang));
    const given = Buffer.from(sig ?? '');
    if (
      expected.length !== given.length ||
      !timingSafeEqual(expected, given) ||
      !this.payments.hostedForm
    ) {
      throw new NotFoundException();
    }
    const checkout = await this.prisma.checkout.findUnique({
      where: { id: checkoutId },
      include: { buyer: true },
    });
    if (!checkout || checkout.paymentStatus !== 'PENDING') throw new NotFoundException();
    const locale = (['en', 'fr', 'es', 'ar'] as const).find((l) => l === lang);
    return this.payments.hostedForm(
      this.paymentRequest(checkout.id, checkout.totalMad, checkout.buyer, locale),
    );
  }

  /** Called by the buyer's app after the provider step. */
  async confirm(
    user: AuthUser,
    checkoutId: string,
  ): Promise<{ status: string; orders: OrderDto[] }> {
    const checkout = await this.prisma.checkout.findUnique({ where: { id: checkoutId } });
    if (!checkout || checkout.buyerId !== user.id) throw new NotFoundException();
    if (checkout.paymentStatus === 'PENDING' && checkout.providerRef) {
      const outcome = await this.payments.confirmPayment(checkout.providerRef);
      await this.applyPaymentOutcome(checkout.providerRef, outcome);
    }
    const updated = await this.prisma.checkout.findUniqueOrThrow({ where: { id: checkoutId } });
    const orders = await this.prisma.order.findMany({
      where: { checkoutId },
      include: orderInclude,
    });
    return { status: updated.paymentStatus, orders: orders.map(toOrderDto) };
  }

  /**
   * Idempotent: a repeated webhook or confirm does nothing once the payment is settled.
   * Emails go out once, after the transaction that settled the payment has committed.
   */
  async applyPaymentOutcome(providerRef: string, outcome: PaymentOutcome): Promise<void> {
    if (outcome === 'PENDING') return;
    const paidCheckoutId = await this.prisma.$transaction(async (tx) => {
      const settled = await tx.checkout.updateMany({
        where: { providerRef, paymentStatus: 'PENDING' },
        data: { paymentStatus: outcome },
      });
      if (settled.count === 0) return null;
      const checkout = await tx.checkout.findUniqueOrThrow({ where: { providerRef } });
      if (outcome === 'SUCCEEDED') {
        await tx.order.updateMany({
          where: { checkoutId: checkout.id, status: 'PENDING_PAYMENT' },
          data: { status: 'PAID' },
        });
        return checkout.id;
      }
      const orders = await tx.order.findMany({
        where: { checkoutId: checkout.id },
        include: { items: true },
      });
      for (const order of orders) await this.cancelAndRestock(tx, order.id, order.items);
      return null;
    });
    if (paidCheckoutId) void this.notifications.checkoutPaid(paidCheckoutId);
  }

  async listForBuyer(user: AuthUser): Promise<OrderDto[]> {
    const orders = await this.prisma.order.findMany({
      where: { buyerId: user.id },
      include: orderInclude,
      orderBy: { createdAt: 'desc' },
    });
    return orders.map(toOrderDto);
  }

  async listForCooperative(user: AuthUser, status?: OrderStatus): Promise<OrderDto[]> {
    const coop = await this.prisma.cooperative.findUnique({ where: { ownerId: user.id } });
    if (!coop) throw new NotFoundException('You do not have a cooperative');
    const orders = await this.prisma.order.findMany({
      where: {
        cooperativeId: coop.id,
        // Unpaid orders are not the cooperative's to prepare yet.
        status: status ?? { not: 'PENDING_PAYMENT' },
      },
      include: { ...orderInclude, buyer: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return orders.map(toOrderDto);
  }

  async updateStatus(
    user: AuthUser,
    orderId: string,
    input: UpdateOrderStatusInput,
  ): Promise<OrderDto> {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { cooperative: true },
    });
    if (!order || order.cooperative.ownerId !== user.id) throw new NotFoundException();
    return this.move(orderId, input);
  }

  /** Moves an order one step, whoever asks. The caller checks that they may. */
  async move(
    orderId: string,
    input: UpdateOrderStatusInput,
    also?: (tx: Prisma.TransactionClient) => Promise<unknown>,
  ): Promise<OrderDto> {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order) throw new NotFoundException();
    if (!canTransition(order.status, input.status)) {
      throw new BadRequestException(`An order cannot go from ${order.status} to ${input.status}`);
    }
    await this.prisma.$transaction(async (tx) => {
      if (input.status === 'CANCELLED') {
        await this.cancelAndRestock(tx, order.id, order.items);
        // A real provider integration would issue the refund here.
      } else {
        // Only move from the status we checked, so two quick clicks can't skip a step.
        const moved = await tx.order.updateMany({
          where: { id: order.id, status: order.status },
          data: {
            status: input.status,
            ...(input.trackingNumber ? { trackingNumber: input.trackingNumber } : {}),
          },
        });
        if (moved.count === 0)
          throw new ConflictException('This order changed. Reload and try again.');
      }
      await also?.(tx);
    });
    if (input.status === 'SHIPPED') void this.notifications.orderShipped(order.id);
    const updated = await this.prisma.order.findUniqueOrThrow({
      where: { id: orderId },
      include: { ...orderInclude, buyer: { select: { name: true, email: true } } },
    });
    return toOrderDto(updated);
  }

  private async cancelAndRestock(
    tx: Prisma.TransactionClient,
    orderId: string,
    items: { productId: string; quantity: number }[],
  ) {
    const cancelled = await tx.order.updateMany({
      where: { id: orderId, status: { not: 'CANCELLED' } },
      data: { status: 'CANCELLED' },
    });
    if (cancelled.count === 0) return;
    for (const item of items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
    }
  }
}
