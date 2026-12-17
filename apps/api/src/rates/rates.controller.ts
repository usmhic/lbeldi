import { Controller, Get, Inject } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { RatesResponse } from '@lbeldi/shared';
import { APP_CONFIG, type AppConfig } from '../config.js';

const startedAt = new Date().toISOString();

@ApiTags('meta')
@Controller()
export class RatesController {
  constructor(@Inject(APP_CONFIG) private readonly config: AppConfig) {}

  /** Display rates. Swap for a live FX feed later; charges stay in MAD. */
  @Get('rates')
  rates(): RatesResponse {
    return {
      base: 'MAD',
      paymentProvider: this.config.paymentProvider,
      rates: this.config.rates,
      updatedAt: startedAt,
    };
  }

  @Get('health')
  health() {
    return { ok: true };
  }
}
