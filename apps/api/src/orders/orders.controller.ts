import { createHash } from 'node:crypto';
import {
  All,
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import { ApiExcludeEndpoint, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import {
  type CheckoutInput,
  ORDER_STATUSES,
  type OrderStatus,
  type UpdateOrderStatusInput,
  checkoutSchema,
  updateOrderStatusSchema,
} from '@lbeldi/shared';
import type { AuthUser } from '../auth/auth.types.js';
import { Auth, CurrentUser } from '../auth/decorators.js';
import { QueryEnum } from '../common/query.js';
import { ApiZodBody, ZodPipe } from '../common/zod.js';
import { PAYMENT_PROVIDER, type PaymentProvider } from '../payments/payment-provider.js';
import { APP_CONFIG, type AppConfig } from '../config.js';
import { OrdersService } from './orders.service.js';

const PAY_PAGE_SCRIPT = "document.getElementById('pay').submit();";
const PAY_PAGE_SCRIPT_HASH = createHash('sha256').update(PAY_PAGE_SCRIPT).digest('base64');

@ApiTags('orders')
@Controller()
export class OrdersController {
  constructor(
    @Inject(OrdersService) private readonly orders: OrdersService,
    @Inject(PAYMENT_PROVIDER) private readonly payments: PaymentProvider,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  @Post('checkout')
  @ApiOperation({ summary: 'Pay for a cart: one checkout, one order per cooperative' })
  @Auth()
  @ApiZodBody(checkoutSchema)
  checkout(@CurrentUser() user: AuthUser, @Body(new ZodPipe(checkoutSchema)) body: CheckoutInput) {
    return this.orders.checkout(user, body);
  }

  @Post('checkout/:id/confirm')
  @ApiOperation({ summary: "Ask for the payment's result after the buyer comes back" })
  @Auth()
  @HttpCode(200)
  confirm(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.orders.confirm(user, id);
  }

  /** Payment provider callbacks. The provider verifies its own signature. */
  @Post('payments/webhooks/:provider')
  @SkipThrottle()
  @HttpCode(200)
  @ApiExcludeEndpoint()
  async webhook(
    @Param('provider') provider: string,
    @Req() req: Request & { rawBody?: Buffer },
    @Res({ passthrough: true }) res: Response,
  ) {
    if (provider !== this.payments.name) return { ignored: true };
    const event = await this.payments.parseWebhook(req.headers, req.rawBody ?? Buffer.from(''));
    await this.orders.applyPaymentOutcome(event.providerRef, event.outcome);
    if (event.reply) {
      res.type('text/plain');
      return event.reply;
    }
    return { received: true };
  }

  /** A small page that posts the buyer's browser to the provider's hosted payment form. */
  @Get('payments/:provider/pay/:checkoutId')
  @ApiExcludeEndpoint()
  async payPage(
    @Param('provider') provider: string,
    @Param('checkoutId') checkoutId: string,
    @Query('lang') lang: string,
    @Query('sig') sig: string,
    @Res() res: Response,
  ) {
    if (provider !== this.payments.name) return res.status(404).end();
    const form = await this.orders.hostedForm(checkoutId, lang, sig);
    const escape = (v: string) =>
      v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const inputs = Object.entries(form.fields)
      .map(
        ([name, value]) => `<input type="hidden" name="${escape(name)}" value="${escape(value)}">`,
      )
      .join('');
    res
      .status(200)
      .set('Cache-Control', 'no-store')
      .set(
        'Content-Security-Policy',
        `default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-${PAY_PAGE_SCRIPT_HASH}'; form-action ${new URL(form.url).origin}`,
      )
      .type('html')
      .send(
        `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Lbeldi</title></head>` +
          `<body style="font-family:system-ui;text-align:center;padding:3rem">` +
          `<form id="pay" method="post" action="${escape(form.url)}">${inputs}` +
          `<p>Redirecting to the secure payment page…</p><button type="submit">Continue</button></form>` +
          `<script>${PAY_PAGE_SCRIPT}</script></body></html>`,
      );
  }

  /** Where the provider sends the buyer back (it may POST). We forward them to the web shop. */
  @All('payments/:provider/return/:checkoutId')
  @ApiExcludeEndpoint()
  paymentReturn(@Param('checkoutId') checkoutId: string, @Res() res: Response) {
    res.redirect(
      303,
      `${this.config.webUrl}/checkout/return?checkout=${encodeURIComponent(checkoutId)}`,
    );
  }

  @Get('orders')
  @ApiOperation({ summary: "List the buyer's orders" })
  @Auth()
  mine(@CurrentUser() user: AuthUser) {
    return this.orders.listForBuyer(user);
  }

  @Get('me/orders')
  @ApiOperation({ summary: 'List the orders a cooperative has received' })
  @Auth('COOP_OWNER')
  @ApiQuery({ name: 'status', required: false, enum: ORDER_STATUSES })
  cooperativeOrders(
    @CurrentUser() user: AuthUser,
    @Query('status', new QueryEnum(ORDER_STATUSES)) status?: OrderStatus,
  ) {
    return this.orders.listForCooperative(user, status);
  }

  @Patch('me/orders/:id')
  @ApiOperation({ summary: 'Move an order forward, with a tracking number' })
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
