import { createHash, timingSafeEqual } from 'node:crypto';
import { BadRequestException } from '@nestjs/common';
import type {
  CreatePaymentRequest,
  CreatePaymentResult,
  HostedForm,
  PaymentEvent,
  PaymentOutcome,
  PaymentProvider,
} from './payment-provider.js';

/** CMI's test gateway. Live merchants get the production URL from CMI with their credentials. */
export const CMI_TEST_GATEWAY = 'https://testpayment.cmi.co.ma/fim/est3Dgate';

export interface CmiConfig {
  clientId: string;
  storeKey: string;
  gatewayUrl: string;
  /** Public base URL of this API, which CMI calls back and sends the buyer to. */
  apiPublicUrl: string;
  /** Public base URL of the web shop, shown to the buyer as the shop's address. */
  shopUrl: string;
}

/** ISO 4217 numeric code for the Moroccan dirham. CMI charges in MAD. */
const MAD_NUMERIC = '504';

function escapeValue(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\|/g, '\\|');
}

/**
 * CMI "ver3" hash: every parameter except the hash itself and "encoding",
 * sorted by name without regard to case, values escaped and joined with "|",
 * followed by the store key, then SHA-512 and Base64.
 */
export function cmiHash(params: Record<string, string>, storeKey: string): string {
  const names = Object.keys(params)
    .filter((name) => !['hash', 'encoding'].includes(name.toLowerCase()))
    .sort((a, b) => {
      const x = a.toLowerCase();
      const y = b.toLowerCase();
      return x < y ? -1 : x > y ? 1 : 0;
    });
  const plain = [
    ...names.map((name) => escapeValue(params[name] ?? '')),
    escapeValue(storeKey),
  ].join('|');
  return createHash('sha512').update(plain, 'utf8').digest('base64');
}

function sameHash(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/**
 * CMI (Centre Monétique Interbancaire) hosted 3-D Secure payment page.
 * This is how most Moroccan banks accept Visa, Mastercard and CMI cards online.
 *
 * Flow:
 * 1. The buyer's browser posts a signed form to CMI's page (served by GET /payments/cmi/pay/:checkoutId).
 * 2. CMI calls POST /payments/webhooks/cmi server to server with the result. We verify the hash
 *    and answer "ACTION=POSTAUTH" to capture an approved payment.
 * 3. CMI sends the buyer to okUrl or failUrl, which redirect to the web shop's return page.
 *
 * Field names follow CMI's merchant integration guide. Check them against the
 * version of the guide CMI gives you when you sign up, and test in CMI's test
 * environment before going live.
 */
export class CmiPaymentProvider implements PaymentProvider {
  readonly name = 'cmi';

  constructor(private readonly config: CmiConfig) {
    if (!config.clientId || !config.storeKey) {
      throw new Error('CMI needs CMI_CLIENT_ID and CMI_STORE_KEY.');
    }
  }

  async createPayment(request: CreatePaymentRequest): Promise<CreatePaymentResult> {
    // CMI identifies the payment by our order id (oid); we use the checkout id.
    return {
      providerRef: request.checkoutId,
      action: { type: 'redirect', url: request.hostedPageUrl },
    };
  }

  hostedForm(request: CreatePaymentRequest): HostedForm {
    const api = this.config.apiPublicUrl.replace(/\/$/, '');
    const fields: Record<string, string> = {
      clientid: this.config.clientId,
      storetype: '3D_PAY_HOSTING',
      TranType: 'PreAuth',
      amount: (request.amountMad / 100).toFixed(2),
      currency: MAD_NUMERIC,
      oid: request.checkoutId,
      okUrl: `${api}/payments/cmi/return/${request.checkoutId}`,
      failUrl: `${api}/payments/cmi/return/${request.checkoutId}`,
      callbackUrl: `${api}/payments/webhooks/cmi`,
      shopurl: this.config.shopUrl,
      lang: request.locale === 'ar' || request.locale === 'en' ? request.locale : 'fr',
      email: request.buyerEmail,
      BillToName: request.buyerName,
      rnd: Date.now().toString(),
      hashAlgorithm: 'ver3',
      encoding: 'UTF-8',
      CallbackResponse: 'true',
    };
    fields.hash = cmiHash(fields, this.config.storeKey);
    return { url: this.config.gatewayUrl, fields };
  }

  /** CMI reports results only through the callback, so the buyer's return alone settles nothing. */
  async confirmPayment(): Promise<PaymentOutcome> {
    return 'PENDING';
  }

  async parseWebhook(
    _headers: Record<string, string | string[] | undefined>,
    rawBody: Buffer,
  ): Promise<PaymentEvent> {
    const params = Object.fromEntries(new URLSearchParams(rawBody.toString('utf8')));
    const received = params.HASH ?? params.hash;
    if (!received || !params.oid || !sameHash(received, cmiHash(params, this.config.storeKey))) {
      throw new BadRequestException('Invalid CMI signature');
    }
    if (params.ProcReturnCode === '00') {
      return { providerRef: params.oid, outcome: 'SUCCEEDED', reply: 'ACTION=POSTAUTH' };
    }
    return { providerRef: params.oid, outcome: 'FAILED', reply: 'APPROVED' };
  }
}
