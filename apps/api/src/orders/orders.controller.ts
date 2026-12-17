import { Body, Controller, Get, HttpCode, Inject, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiExcludeEndpoint, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import {
  type CheckoutInput,
  type UpdateOrderStatusInput,
  checkoutSchema,
  updateOrderStatusSchema,
} from '@lbeldi/shared';
import type { AuthUser } from '../auth/auth.types.js';
import { Auth, CurrentUser } from '../auth/decorators.js';
import { ApiZodBody, ZodPipe } from '../common/zod.js';
import { PAYMENT_PROVIDER, type PaymentProvider } from '../payments/payment-provider.js';
import { OrdersService } from './orders.service.js';

@ApiTags('orders')
@Controller()
export class OrdersController {
  constructor(
    @Inject(OrdersService) private readonly orders: OrdersService,
    @Inject(PAYMENT_PROVIDER) private readonly payments: PaymentProvider,
  ) {}

  @Post('checkout')
  @Auth()
  @ApiZodBody(checkoutSchema)
  checkout(@CurrentUser() user: AuthUser, @Body(new ZodPipe(checkoutSchema)) body: CheckoutInput) {
    return this.orders.checkout(user, body);
  }

  @Post('checkout/:id/confirm')
  @Auth()
  @HttpCode(200)
  confirm(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.orders.confirm(user, id);
  }

  /** Payment provider callbacks. The provider verifies its own signature. */
  @Post('payments/webhooks/:provider')
  @HttpCode(200)
  @ApiExcludeEndpoint()
  async webhook(@Param('provider') provider: string, @Req() req: Request & { rawBody?: Buffer }) {
    if (provider !== this.payments.name) return { ignored: true };
    const event = await this.payments.parseWebhook(req.headers, req.rawBody ?? Buffer.from(''));
    await this.orders.applyPaymentOutcome(event.providerRef, event.outcome);
    return { received: true };
  }

  @Get('orders')
  @Auth()
  mine(@CurrentUser() user: AuthUser) {
    return this.orders.listForBuyer(user);
  }

  @Get('me/orders')
  @Auth('COOP_OWNER')
  @ApiQuery({ name: 'status', required: false })
  cooperativeOrders(@CurrentUser() user: AuthUser, @Query('status') status?: string) {
    return this.orders.listForCooperative(user, status);
  }

  @Patch('me/orders/:id')
  @Auth('COOP_OWNER')
  @ApiZodBody(updateOrderStatusSchema)
  updateStatus(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodPipe(updateOrderStatusSchema)) body: UpdateOrderStatusInput,
  ) {
    return this.orders.updateStatus(user, id, body);
  }
}
