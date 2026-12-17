import { Inject, Injectable, Logger } from '@nestjs/common';
import { type Locale, formatMoney, isLocale, localize } from '@lbeldi/shared';
import { APP_CONFIG, type AppConfig } from '../config.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { MailService } from './mail.service.js';
import { compose, mailStrings } from './templates.js';

/**
 * Decides who hears about what. Every method looks up fresh data, sends, and swallows
 * errors, so callers can fire and forget after their database transaction has committed.
 */
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger('Notifications');

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(MailService) private readonly mail: MailService,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  private link(locale: string, path: string): string {
    return `${this.config.webUrl}/${isLocale(locale) ? locale : 'fr'}${path}`;
  }

  private async guard(what: string, task: () => Promise<unknown>): Promise<void> {
    try {
      await task();
    } catch (error) {
      this.logger.error(`Could not send ${what}: ${String(error)}`);
    }
  }

  /** A checkout was paid: thank the buyer, and tell each cooperative it has an order to prepare. */
  checkoutPaid(checkoutId: string): Promise<void> {
    return this.guard(`payment emails for ${checkoutId}`, async () => {
      const checkout = await this.prisma.checkout.findUnique({
        where: { id: checkoutId },
        include: {
          buyer: true,
          orders: { include: { items: true, cooperative: { include: { owner: true } } } },
        },
      });
      if (!checkout) return;
      const buyerLocale = checkout.locale as Locale;
      const s = mailStrings(buyerLocale);
      const refs = checkout.orders.map((o) => o.reference).join(', ');
      await this.mail.send({
        to: checkout.buyer.email,
        subject: s.orderPaid.subject(refs),
        text: compose(
          s,
          checkout.buyer.name,
          s.orderPaid.body(refs, formatMoney(checkout.totalMad, 'MAD', buyerLocale)),
          `${s.orderPaid.link} ${this.link(buyerLocale, '/orders')}`,
        ),
      });

      for (const order of checkout.orders) {
        const owner = order.cooperative.owner;
        const ownerLocale = owner.locale as Locale;
        const c = mailStrings(ownerLocale);
        const items = order.items
          .map(
            (i) => `- ${i.quantity} × ${localize(i.title as Record<string, string>, ownerLocale)}`,
          )
          .join('\n');
        await this.mail.send({
          to: order.cooperative.contactEmail || owner.email,
          subject: c.newOrder.subject(order.reference),
          text: compose(
            c,
            owner.name,
            c.newOrder.body(order.reference, items),
            `${c.newOrder.link} ${this.link(ownerLocale, '/dashboard')}`,
          ),
        });
      }
    });
  }

  /** A cooperative marked an order as shipped. */
  orderShipped(orderId: string): Promise<void> {
    return this.guard(`shipping email for ${orderId}`, async () => {
      const order = await this.prisma.order.findUnique({
        where: { id: orderId },
        include: { buyer: true, cooperative: true, checkout: true },
      });
      if (!order) return;
      const locale = order.checkout.locale;
      const s = mailStrings(locale);
      await this.mail.send({
        to: order.buyer.email,
        subject: s.shipped.subject(order.reference),
        text: compose(
          s,
          order.buyer.name,
          s.shipped.body(order.reference, order.cooperative.name),
          order.trackingNumber ? s.shipped.tracking(order.trackingNumber) : undefined,
          `${s.shipped.link} ${this.link(locale, '/orders')}`,
        ),
      });
    });
  }

  /** An admin verified, rejected or suspended a cooperative. */
  cooperativeReviewed(cooperativeId: string): Promise<void> {
    return this.guard(`review email for ${cooperativeId}`, async () => {
      const coop = await this.prisma.cooperative.findUnique({
        where: { id: cooperativeId },
        include: { owner: true },
      });
      if (!coop || coop.status === 'PENDING') return;
      const s = mailStrings(coop.owner.locale);
      const template =
        coop.status === 'VERIFIED'
          ? s.verified
          : coop.status === 'REJECTED'
            ? s.rejected
            : s.suspended;
      await this.mail.send({
        to: coop.owner.email,
        subject: template.subject,
        text: compose(
          s,
          coop.owner.name,
          template.body(coop.name),
          coop.reviewNote ? s.note(coop.reviewNote) : undefined,
          `${s.dashboardLink} ${this.link(coop.owner.locale, '/dashboard')}`,
        ),
      });
    });
  }
}
