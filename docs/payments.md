# Payments

`apps/api/src/payments/payment-provider.ts` defines the interface (`createPayment`, `confirmPayment`, `parseWebhook`, and `hostedForm` for gateways that need a signed form). Pick one with `PAYMENT_PROVIDER`. **No live payment keys are in this repo.**

## Mock (default)

`PAYMENT_PROVIDER=mock` needs no keys, succeeds by default, and fails any amount ending in `.13` MAD so the failure path can be tested. It is refused in production unless `ALLOW_MOCK_PAYMENTS=true`.

## CMI (Centre Monétique Interbancaire)

`apps/api/src/payments/cmi-payment.provider.ts` implements CMI's hosted payment page (3D Secure, `3D_PAY_HOSTING`). Card details are typed on CMI's page, never on Lbeldi.

1. Checkout creates the orders and returns a link to `GET /payments/cmi/pay/:checkoutId` (signed, so only the buyer's own checkout opens).
2. That page posts a signed form to CMI (hash version `ver3`, SHA-512).
3. CMI calls `POST /payments/webhooks/cmi` server to server. The API checks the `HASH`, marks the orders paid or failed, and answers `ACTION=POSTAUTH` (capture) or `APPROVED`.
4. The buyer comes back through `/payments/cmi/return/:checkoutId` to the web page `/checkout/return`, which waits for the bank's answer. On mobile, the gateway opens in the system browser sheet and the app checks the order when it closes.

To try it, ask CMI (through your acquiring bank) for test credentials, then set:

```
PAYMENT_PROVIDER=cmi
CMI_CLIENT_ID=...        # merchant id from CMI
CMI_STORE_KEY=...        # store key from CMI, keep it secret
CMI_GATEWAY_URL=https://testpayment.cmi.co.ma/fim/est3Dgate   # test platform (default)
API_PUBLIC_URL=https://...   # public address of the API, so CMI can reach the callback
```

Before going live, check the field names and hash rules against the integration guide CMI gives you, since they can differ by bank and version, and switch `CMI_GATEWAY_URL` to the production address CMI gives you. Amounts are charged in MAD (ISO 4217 code 504).

Stock is reserved at checkout and given back if payment fails or an order is cancelled. Payment results are applied idempotently, so a callback and a redirect can both arrive safely.

## Other gateways

- **Morocco**: local gateways such as Payzone or YouCan Pay can be added the same way. Most need a Moroccan company and a bank agreement.
- **International buyers**: Stripe or PayPal. Check whether they can onboard a Moroccan business directly; otherwise a payment facilitator or a company abroad may be needed. Also check foreign-currency settlement rules from Bank Al-Maghrib / the Office des Changes.

To add one, implement `PaymentProvider` and register it in `payments.module.ts` under a new `PAYMENT_PROVIDER` value. Webhooks arrive at `POST /payments/webhooks/:provider` with the raw body available for signature checks.
