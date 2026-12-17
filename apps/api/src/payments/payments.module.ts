import { Global, Module } from '@nestjs/common';
import { APP_CONFIG, type AppConfig } from '../config.js';
import { CMI_TEST_GATEWAY, CmiPaymentProvider } from './cmi-payment.provider.js';
import { MockPaymentProvider } from './mock-payment.provider.js';
import { PAYMENT_PROVIDER, type PaymentProvider } from './payment-provider.js';

function createProvider(config: AppConfig): PaymentProvider {
  switch (config.paymentProvider) {
    case 'mock':
      if (process.env.NODE_ENV === 'production' && process.env.ALLOW_MOCK_PAYMENTS !== 'true') {
        throw new Error(
          'The mock payment provider is disabled in production. Configure a real provider.',
        );
      }
      return new MockPaymentProvider();
    case 'cmi':
      return new CmiPaymentProvider({
        clientId: process.env.CMI_CLIENT_ID ?? '',
        storeKey: process.env.CMI_STORE_KEY ?? '',
        gatewayUrl: process.env.CMI_GATEWAY_URL || CMI_TEST_GATEWAY,
        apiPublicUrl: config.apiPublicUrl,
        shopUrl: config.webUrl,
      });
    // Other gateways (Payzone, YouCan Pay, Stripe or PayPal for international cards)
    // plug in here the same way: one class implementing PaymentProvider.
    default:
      throw new Error(`Unknown PAYMENT_PROVIDER "${config.paymentProvider}"`);
  }
}

@Global()
@Module({
  providers: [{ provide: PAYMENT_PROVIDER, inject: [APP_CONFIG], useFactory: createProvider }],
  exports: [PAYMENT_PROVIDER],
})
export class PaymentsModule {}
