import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { CMI_TEST_GATEWAY, CmiPaymentProvider, cmiHash } from './cmi-payment.provider.js';

const provider = new CmiPaymentProvider({
  clientId: '600000000',
  storeKey: 'TEST_STORE_KEY',
  gatewayUrl: CMI_TEST_GATEWAY,
  apiPublicUrl: 'https://api.example.test/',
  shopUrl: 'https://shop.example.test',
});

const request = {
  checkoutId: 'chk_123',
  amountMad: 45050,
  currency: 'MAD' as const,
  description: 'Lbeldi order chk_123',
  buyerEmail: 'buyer@example.test',
  buyerName: 'Amina',
  locale: 'ar' as const,
  returnUrl: 'https://shop.example.test/checkout/return?checkout=chk_123',
  hostedPageUrl: 'https://api.example.test/payments/cmi/pay/chk_123?lang=ar&sig=x',
};

function sign(params: Record<string, string>) {
  return new URLSearchParams({ ...params, HASH: cmiHash(params, 'TEST_STORE_KEY') });
}

describe('cmiHash', () => {
  it('sorts names without regard to case, escapes values and skips hash and encoding', () => {
    const plain = ['1\\|x', '2', 'k\\\\'].join('|');
    const expected = createHash('sha512').update(plain).digest('base64');
    expect(cmiHash({ b: '2', A: '1|x', hash: 'ignored', encoding: 'UTF-8' }, 'k\\')).toBe(expected);
  });
});

describe('CmiPaymentProvider', () => {
  it('builds a signed form for the hosted payment page', () => {
    const form = provider.hostedForm(request);
    expect(form.url).toBe(CMI_TEST_GATEWAY);
    expect(form.fields).toMatchObject({
      clientid: '600000000',
      amount: '450.50',
      currency: '504',
      oid: 'chk_123',
      lang: 'ar',
      storetype: '3D_PAY_HOSTING',
      callbackUrl: 'https://api.example.test/payments/webhooks/cmi',
      okUrl: 'https://api.example.test/payments/cmi/return/chk_123',
    });
    expect(form.fields.hash).toBe(cmiHash(form.fields, 'TEST_STORE_KEY'));
  });

  it('falls back to French for languages CMI does not offer', () => {
    expect(provider.hostedForm({ ...request, locale: 'es' }).fields.lang).toBe('fr');
  });

  it('accepts an approved callback and asks CMI to capture it', async () => {
    const body = sign({
      oid: 'chk_123',
      ProcReturnCode: '00',
      Response: 'Approved',
      amount: '450.50',
    });
    const event = await provider.parseWebhook({}, Buffer.from(body.toString()));
    expect(event).toEqual({
      providerRef: 'chk_123',
      outcome: 'SUCCEEDED',
      reply: 'ACTION=POSTAUTH',
    });
  });

  it('records a declined payment as failed', async () => {
    const body = sign({ oid: 'chk_123', ProcReturnCode: '05', Response: 'Declined' });
    const event = await provider.parseWebhook({}, Buffer.from(body.toString()));
    expect(event.outcome).toBe('FAILED');
  });

  it('rejects callbacks with a wrong or missing signature', async () => {
    const body = sign({ oid: 'chk_123', ProcReturnCode: '05' });
    body.set('ProcReturnCode', '00');
    await expect(provider.parseWebhook({}, Buffer.from(body.toString()))).rejects.toThrow(
      'Invalid CMI signature',
    );
    await expect(
      provider.parseWebhook({}, Buffer.from('oid=chk_123&ProcReturnCode=00')),
    ).rejects.toThrow();
  });

  it('leaves the result to the callback', async () => {
    expect(await provider.confirmPayment()).toBe('PENDING');
  });

  it('refuses to start without credentials', () => {
    expect(
      () =>
        new CmiPaymentProvider({
          clientId: '',
          storeKey: '',
          gatewayUrl: '',
          apiPublicUrl: '',
          shopUrl: '',
        }),
    ).toThrow();
  });
});
