import { randomUUID } from 'node:crypto';
import { BadRequestException } from '@nestjs/common';
import type {
  CreatePaymentRequest,
  CreatePaymentResult,
  PaymentEvent,
  PaymentOutcome,
  PaymentProvider,
} from './payment-provider.js';

/**
 * Test provider for development, demos and automated tests. No money moves.
 * Confirming always succeeds unless the checkout total ends in 13 centimes,
 * which lets tests exercise the failure path.
 */
export class MockPaymentProvider implements PaymentProvider {
  readonly name = 'mock';
  private readonly amounts = new Map<string, number>();

  async createPayment(request: CreatePaymentRequest): Promise<CreatePaymentResult> {
    const providerRef = `mock_${randomUUID()}`;
    this.amounts.set(providerRef, request.amountMad);
    return { providerRef, action: { type: 'confirm' } };
  }

  async confirmPayment(providerRef: string): Promise<PaymentOutcome> {
    const amount = this.amounts.get(providerRef);
    if (amount !== undefined && amount % 100 === 13) return 'FAILED';
    return 'SUCCEEDED';
  }

  async parseWebhook(
    _headers: Record<string, string | string[] | undefined>,
    rawBody: Buffer,
  ): Promise<PaymentEvent> {
    let body: unknown;
    try {
      body = JSON.parse(rawBody.toString('utf8'));
    } catch {
      throw new BadRequestException('Invalid JSON');
    }
    const { providerRef, outcome } = (body ?? {}) as Partial<PaymentEvent>;
    if (
      typeof providerRef !== 'string' ||
      !['SUCCEEDED', 'FAILED', 'PENDING'].includes(String(outcome))
    ) {
      throw new BadRequestException('Expected { providerRef, outcome }');
    }
    return { providerRef, outcome: outcome as PaymentOutcome };
  }
}
