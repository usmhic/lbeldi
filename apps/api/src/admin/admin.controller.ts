import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import {
  COOPERATIVE_STATUSES,
  type CooperativeStatus,
  type HideProductInput,
  ORDER_STATUSES,
  type OrderStatus,
  PRODUCT_STATUSES,
  type ProductStatus,
  ROLES,
  type ReviewCooperativeInput,
  type Role,
  type UpdateOrderStatusInput,
  type UpdateUserInput,
  hideProductSchema,
  reviewCooperativeSchema,
  updateOrderStatusSchema,
  updateUserSchema,
} from '@lbeldi/shared';
import type { AuthUser } from '../auth/auth.types.js';
import { Auth, CurrentUser } from '../auth/decorators.js';
import { QueryEnum, QueryPage, QueryText } from '../common/query.js';
import { ApiZodBody, ZodPipe } from '../common/zod.js';
import { AdminService } from './admin.service.js';
import { AuditService } from './audit.service.js';
import { OverviewService } from './overview.service.js';

const YES = ['true'] as const;

@ApiTags('admin')
@Controller('admin')
@Auth('ADMIN')
export class AdminController {
  constructor(
    @Inject(AdminService) private readonly admin: AdminService,
    @Inject(AuditService) private readonly audit: AuditService,
    @Inject(OverviewService) private readonly overviews: OverviewService,
  ) {}

  @Get('overview')
  @ApiOperation({ summary: 'Read what is waiting, and the figures of the last 30 days' })
  overview() {
    return this.overviews.overview();
  }

  @Get('stats')
  @ApiOperation({ summary: "Read the marketplace's figures since it opened" })
  stats() {
    return this.overviews.stats();
  }

  @Get('cooperatives')
  @ApiOperation({ summary: 'List cooperatives, with an optional status and search' })
  @ApiQuery({ name: 'status', required: false, enum: COOPERATIVE_STATUSES })
  @ApiQuery({ name: 'q', required: false })
  cooperatives(
    @Query('status', new QueryEnum(COOPERATIVE_STATUSES)) status?: CooperativeStatus,
    @Query('q', QueryText) q?: string,
  ) {
    return this.admin.cooperatives({ status, q });
  }

  @Post('cooperatives/:id/review')
  @ApiOperation({ summary: 'Verify, reject or suspend a cooperative' })
  @ApiZodBody(reviewCooperativeSchema)
  review(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodPipe(reviewCooperativeSchema)) body: ReviewCooperativeInput,
  ) {
    return this.admin.reviewCooperative(user, id, body);
  }

  @Get('users')
  @ApiOperation({ summary: 'Search accounts by name or email' })
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'role', required: false, enum: ROLES })
  @ApiQuery({ name: 'suspended', required: false, enum: YES })
  @ApiQuery({ name: 'page', required: false, type: Number })
  users(
    @Query('q', QueryText) q?: string,
    @Query('role', new QueryEnum(ROLES)) role?: Role,
    @Query('suspended', new QueryEnum(YES)) suspended?: 'true',
    @Query('page', QueryPage) page?: number,
  ) {
    return this.admin.users({ q, role, suspended: Boolean(suspended), page });
  }

  @Patch('users/:id')
  @ApiOperation({ summary: 'Suspend or restore an account, or make it an admin' })
  @ApiZodBody(updateUserSchema)
  updateUser(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodPipe(updateUserSchema)) body: UpdateUserInput,
  ) {
    return this.admin.updateUser(user, id, body);
  }

  @Get('products')
  @ApiOperation({ summary: 'Search the products of every cooperative' })
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'status', required: false, enum: PRODUCT_STATUSES })
  @ApiQuery({ name: 'hidden', required: false, enum: YES })
  @ApiQuery({ name: 'page', required: false, type: Number })
  products(
    @Query('q', QueryText) q?: string,
    @Query('status', new QueryEnum(PRODUCT_STATUSES)) status?: ProductStatus,
    @Query('hidden', new QueryEnum(YES)) hidden?: 'true',
    @Query('page', QueryPage) page?: number,
  ) {
    return this.admin.products({ q, status, hidden: Boolean(hidden), page });
  }

  @Patch('products/:id')
  @ApiOperation({ summary: 'Hide a product from the shop, or show it again' })
  @ApiZodBody(hideProductSchema)
  hideProduct(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodPipe(hideProductSchema)) body: HideProductInput,
  ) {
    return this.admin.hideProduct(user, id, body);
  }

  @Get('orders')
  @ApiOperation({ summary: 'Search orders by reference, buyer or cooperative' })
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'status', required: false, enum: ORDER_STATUSES })
  @ApiQuery({ name: 'late', required: false, enum: YES })
  @ApiQuery({ name: 'page', required: false, type: Number })
  orders(
    @Query('q', QueryText) q?: string,
    @Query('status', new QueryEnum(ORDER_STATUSES)) status?: OrderStatus,
    @Query('late', new QueryEnum(YES)) late?: 'true',
    @Query('page', QueryPage) page?: number,
  ) {
    return this.admin.orders({ q, status, late: Boolean(late), page });
  }

  @Patch('orders/:id')
  @ApiOperation({ summary: 'Move an order forward for its cooperative, or cancel it' })
  @ApiZodBody(updateOrderStatusSchema)
  moveOrder(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodPipe(updateOrderStatusSchema)) body: UpdateOrderStatusInput,
  ) {
    return this.admin.moveOrder(user, id, body);
  }

  @Get('activity')
  @ApiOperation({ summary: 'Read what the admins did, newest first' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  activity(@Query('page', QueryPage) page?: number) {
    return this.audit.list(page);
  }
}
