import type { Locale, PaymentAction } from '@lbeldi/shared';

export interface CreatePaymentRequest {
  checkoutId: string;
  /** Amount in MAD centimes. */
  amountMad: number;
  currency: 'MAD';
  description: string;
  buyerEmail: string;
  buyerName: string;
  locale?: Locale;
  /** Where the provider should send the buyer back after paying. */
  returnUrl: string;
  /** Our own page that posts the buyer to a provider's hosted form (see hostedForm). */
  hostedPageUrl: string;
}

/** A form the buyer's browser posts to the provider's payment page. */
export interface HostedForm {
  url: string;
  fields: Record<string, string>;
}

export interface CreatePaymentResult {
  providerRef: string;
  action: PaymentAction;
}

export type PaymentOutcome = 'SUCCEEDED' | 'FAILED' | 'PENDING';

export interface PaymentEvent {
  providerRef: string;
  outcome: PaymentOutcome;
  /** Plain-text body the provider expects in answer to its callback, if any. */
  reply?: string;
}

/**
 * Every payment gateway plugs in behind this interface. A real provider
 * (CMI, a card processor, PayPal…) implements it in its own file and is picked
 * with PAYMENT_PROVIDER. The rest of the app never talks to a gateway directly.
 */
export interface PaymentProvider {
  readonly name: string;
  createPayment(request: CreatePaymentRequest): Promise<CreatePaymentResult>;
  /** For providers whose payment page is reached by posting a signed form. */
  hostedForm?(request: CreatePaymentRequest): HostedForm;
  /**
   * Called when the buyer comes back or the client confirms. Providers that
   * only report results by webhook should return PENDING here.
   */
  confirmPayment(providerRef: string): Promise<PaymentOutcome>;
  /**
   * Turns a provider callback into a payment event. Implementations MUST verify
   * the provider's signature and throw when it does not match.
   */
  parseWebhook(
    headers: Record<string, string | string[] | undefined>,
    rawBody: Buffer,
  ): Promise<PaymentEvent>;
}

export const PAYMENT_PROVIDER = Symbol('PAYMENT_PROVIDER');
