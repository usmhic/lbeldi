import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  Inject,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import {
  COOPERATIVE_STATUSES,
  type CooperativeStatus,
  type ReviewCooperativeInput,
  reviewCooperativeSchema,
} from '@lbeldi/shared';
import { Auth } from '../auth/decorators.js';
import { toCooperativeDto } from '../common/mappers.js';
import { QueryEnum } from '../common/query.js';
import { ApiZodBody, ZodPipe } from '../common/zod.js';
import { NotificationsService } from '../mail/notifications.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@ApiTags('admin')
@Controller('admin')
@Auth('ADMIN')
export class AdminController {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
  ) {}

  @Get('cooperatives')
  @ApiOperation({ summary: 'List cooperatives, with an optional status' })
  @ApiQuery({ name: 'status', required: false, enum: COOPERATIVE_STATUSES })
  async cooperatives(
    @Query('status', new QueryEnum(COOPERATIVE_STATUSES)) status?: CooperativeStatus,
  ) {
    const coops = await this.prisma.cooperative.findMany({
      where: status ? { status } : {},
      include: {
        storySections: true,
        _count: { select: { products: true } },
        owner: { select: { email: true, name: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
    return coops.map((c) => ({ ...toCooperativeDto(c, { includePrivate: true }), owner: c.owner }));
  }

  @Post('cooperatives/:id/review')
  @ApiOperation({ summary: 'Verify, reject or suspend a cooperative' })
  @ApiZodBody(reviewCooperativeSchema)
  async review(
    @Param('id') id: string,
    @Body(new ZodPipe(reviewCooperativeSchema)) body: ReviewCooperativeInput,
  ) {
    const coop = await this.prisma.cooperative.findUnique({ where: { id } });
    if (!coop) throw new NotFoundException();
    const updated = await this.prisma.cooperative.update({
      where: { id },
      data: {
        status: body.decision,
        reviewNote: body.note ?? null,
        verifiedAt:
          body.decision === 'VERIFIED'
            ? new Date()
            : body.decision === 'SUSPENDED'
              ? coop.verifiedAt
              : null,
      },
      include: { storySections: true, _count: { select: { products: true } } },
    });
    if (coop.status !== body.decision) void this.notifications.cooperativeReviewed(id);
    return toCooperativeDto(updated, { includePrivate: true });
  }

  @Get('stats')
  @ApiOperation({ summary: "Read the marketplace's figures" })
  async stats() {
    const [cooperatives, pending, products, paidOrders] = await Promise.all([
      this.prisma.cooperative.count({ where: { status: 'VERIFIED' } }),
      this.prisma.cooperative.count({ where: { status: 'PENDING' } }),
      this.prisma.product.count({ where: { status: 'ACTIVE' } }),
      this.prisma.order.aggregate({
        where: { status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } },
        _count: true,
        _sum: { totalMad: true },
      }),
    ]);
    return {
      verifiedCooperatives: cooperatives,
      pendingCooperatives: pending,
      activeProducts: products,
      paidOrders: paidOrders._count,
      salesMad: paidOrders._sum.totalMad ?? 0,
    };
  }
}
