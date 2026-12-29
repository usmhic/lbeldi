import { Inject, Injectable } from '@nestjs/common';
import type { AdminOverviewDto } from '@lbeldi/shared';
import type { OrderStatus, Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

const DAY = 86_400_000;
const DAYS = 30;
const PAID: OrderStatus[] = ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

/** A paid order should be on its way within three days. */
export const lateOrders = (now = new Date()): Prisma.OrderWhereInput => ({
  status: { in: ['PAID', 'PROCESSING'] },
  createdAt: { lt: new Date(now.getTime() - 3 * DAY) },
});

/** The figures of the admin panel's first page. */
@Injectable()
export class OverviewService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async overview(now = new Date()): Promise<AdminOverviewDto> {
    const since = new Date(now.getTime() - DAYS * DAY);
    const before = new Date(now.getTime() - 2 * DAYS * DAY);
    const { user, cooperative, product, order } = this.prisma;

    const [
      pending,
      late,
      hiddenProducts,
      suspendedUsers,
      buyers,
      cooperatives,
      products,
      newUsers,
      previousUsers,
      days,
      best,
    ] = await Promise.all([
      cooperative.count({ where: { status: 'PENDING' } }),
      order.count({ where: lateOrders(now) }),
      product.count({ where: { hiddenAt: { not: null } } }),
      user.count({ where: { suspendedAt: { not: null } } }),
      user.count({ where: { role: 'BUYER' } }),
      cooperative.count({ where: { status: 'VERIFIED' } }),
      product.count({ where: { status: 'ACTIVE', hiddenAt: null } }),
      user.count({ where: { createdAt: { gte: since } } }),
      user.count({ where: { createdAt: { gte: before, lt: since } } }),
      this.salesByDay(now, 2 * DAYS),
      order.groupBy({
        by: ['cooperativeId'],
        where: { status: { in: PAID }, createdAt: { gte: since } },
        _count: true,
        _sum: { totalMad: true },
        orderBy: { _sum: { totalMad: 'desc' } },
        take: 5,
      }),
    ]);
    const names = await cooperative.findMany({
      where: { id: { in: best.map((row) => row.cooperativeId) } },
      select: { id: true, slug: true, name: true },
    });

    const [sales, previous] = [days.slice(DAYS), days.slice(0, DAYS)].map((month) => ({
      salesMad: month.reduce((sum, day) => sum + day.salesMad, 0),
      orders: month.reduce((sum, day) => sum + day.orders, 0),
    }));

    return {
      waiting: { cooperatives: pending, lateOrders: late, hiddenProducts, suspendedUsers },
      totals: { buyers, cooperatives, products },
      sales: {
        ...sales!,
        previousSalesMad: previous!.salesMad,
        previousOrders: previous!.orders,
      },
      newUsers: { count: newUsers, previousCount: previousUsers },
      days: days.slice(DAYS),
      topCooperatives: best.flatMap((row) => {
        const coop = names.find((c) => c.id === row.cooperativeId);
        return coop ? [{ ...coop, salesMad: row._sum.totalMad ?? 0, orders: row._count }] : [];
      }),
    };
  }

  /** The totals since the marketplace opened. */
  async stats() {
    const [verifiedCooperatives, pendingCooperatives, activeProducts, paid] = await Promise.all([
      this.prisma.cooperative.count({ where: { status: 'VERIFIED' } }),
      this.prisma.cooperative.count({ where: { status: 'PENDING' } }),
      this.prisma.product.count({ where: { status: 'ACTIVE' } }),
      this.prisma.order.aggregate({
        where: { status: { in: PAID } },
        _count: true,
        _sum: { totalMad: true },
      }),
    ]);
    return {
      verifiedCooperatives,
      pendingCooperatives,
      activeProducts,
      paidOrders: paid._count,
      salesMad: paid._sum.totalMad ?? 0,
    };
  }

  /** Days as people in Morocco count them. The database fills in the ones without a sale. */
  private async salesByDay(now: Date, count: number): Promise<AdminOverviewDto['days']> {
    const rows = await this.prisma.$queryRaw<{ date: string; sales: bigint; orders: bigint }[]>`
      WITH today AS (
        SELECT (${now}::timestamptz AT TIME ZONE 'Africa/Casablanca')::date AS day
      )
      SELECT to_char(d.day, 'YYYY-MM-DD') AS date,
             COALESCE(SUM(o."totalMad"), 0) AS sales,
             COUNT(o.id) AS orders
      FROM today,
           generate_series(today.day - ${count - 1}::int, today.day, interval '1 day') AS d(day)
      LEFT JOIN "Order" o
        ON o.status::text = ANY(${PAID})
       AND (o."createdAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Casablanca')::date = d.day::date
       AND o."createdAt" >= ${new Date(now.getTime() - (count + 1) * DAY)}
      GROUP BY d.day
      ORDER BY d.day`;
    return rows.map((row) => ({
      date: row.date,
      salesMad: Number(row.sales),
      orders: Number(row.orders),
    }));
  }
}
