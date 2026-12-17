# Lbeldi

A marketplace for Moroccan cooperatives (تعاونيات / coopératives). Each cooperative gets a storytelling page (who they are, where they work, how they make things) and a shop, so buyers in Morocco and abroad can trust what they buy and order it directly.

## Stack, and why

| Part     | Tech                                                    | Why                                                                                                                                                                                            |
| -------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Monorepo | pnpm workspaces + Turborepo                             | One install, shared types and code across API, web and mobile                                                                                                                                  |
| Shared   | TypeScript + zod (`packages/shared`)                    | Validation schemas, currency maths, translations (en/fr/es/ar) used by every app                                                                                                               |
| API      | NestJS + Prisma + PostgreSQL                            | Widely used, structured TypeScript backend; Prisma gives typed queries and migrations                                                                                                          |
| Web      | React, with Next.js (App Router) + next-intl + Tailwind | Next.js is the standard React framework: server-rendered pages are good for SEO and fast story pages; next-intl handles locales and RTL                                                        |
| Mobile   | Expo (React Native) + expo-router                       | Renders real native views on Android and iOS from one codebase; native tab bar and stack navigation, system icons, keyboard and autofill hints, and the system browser sheet for card payments |

## What's in it

- **Four languages**: English, French, Spanish and Arabic. Arabic switches the whole layout to right-to-left (web and mobile). Content fields (story, product titles…) are stored per language with fallbacks.
- **Multi-currency display**: prices are stored in MAD centimes. Buyers can view them in MAD, EUR, USD or GBP; the charge is always in MAD. Rates come from `EXCHANGE_RATES` (see `.env.example`) and are served at `GET /rates`.
- **Cooperative accounts**: register as a cooperative, edit the profile and story chapters, add and manage products, and move orders through `PAID → PROCESSING → SHIPPED → DELIVERED`.
- **Credibility**: a cooperative stays hidden until an admin verifies it (registration number, ONSSA/ODCO details, certifications). Verified cooperatives show a badge.
- **Buyers**: browse cooperatives and products by category and region, cart, checkout, order history. One checkout is split into one order per cooperative.
- **Admin**: review cooperatives (verify, reject, suspend) and see basic stats.
- **Payments**: behind a `PaymentProvider` interface, with a **mock provider** for development and a **CMI** provider (Moroccan interbank card gateway) that runs against CMI's test platform (see below).
- **Design**: one calm design system on web (`apps/web/src/app/globals.css`) and mobile (`apps/mobile/src/theme.ts`): sand background, clay accent, serif headings, large touch targets, visible focus, skip link, labelled fields, reduced-motion support, and layouts that mirror for Arabic.

## Layout

```
apps/api      NestJS REST API (Swagger at /docs)
apps/web      Next.js web app
apps/mobile   Expo app
packages/shared  types, zod schemas, currency, translations
```

## Running it locally

Needs Node 22+, pnpm 10 and PostgreSQL 16 (Docker is the easy way).

```bash
pnpm install
pnpm db:up                     # starts Postgres in Docker (or use your own)
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
pnpm --filter @lbeldi/shared build
pnpm db:migrate                # creates the tables
pnpm db:seed                   # sample cooperatives, products and accounts
pnpm dev:api                   # http://localhost:4000 (docs at /docs)
pnpm dev:web                   # http://localhost:3000
```

Mobile (Expo Go or an emulator):

```bash
cp apps/mobile/.env.example apps/mobile/.env   # set EXPO_PUBLIC_API_URL to your computer's LAN IP
pnpm dev:mobile
```

### Demo accounts

They share one password: the value of `SEED_DEMO_PASSWORD` in `apps/api/.env`, or a random one that `pnpm db:seed` prints. The seeded cooperatives are fictional.

| Email                | Role                                                  |
| -------------------- | ----------------------------------------------------- |
| admin@lbeldi.test    | Admin                                                 |
| buyer@lbeldi.test    | Buyer                                                 |
| tamount@lbeldi.test  | Owner of a verified argan cooperative                 |
| azilal@lbeldi.test   | Owner of a verified weaving cooperative               |
| imilchil@lbeldi.test | Owner of a honey cooperative waiting for verification |

### Tests

```bash
pnpm test        # unit tests everywhere; API end-to-end tests run when DATABASE_URL is set
pnpm typecheck
pnpm build
```

## Payments

`apps/api/src/payments/payment-provider.ts` defines the interface (`createPayment`, `confirmPayment`, `parseWebhook`, and `hostedForm` for gateways that need a signed form). Pick one with `PAYMENT_PROVIDER`. **No live payment keys are in this repo.**

### Mock (default)

`PAYMENT_PROVIDER=mock` needs no keys, succeeds by default, and fails any amount ending in `.13` MAD so the failure path can be tested. It is refused in production unless `ALLOW_MOCK_PAYMENTS=true`.

### CMI (Centre Monétique Interbancaire)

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

### Other gateways

- **Morocco**: local gateways such as Payzone or YouCan Pay can be added the same way. Most need a Moroccan company and a bank agreement.
- **International buyers**: Stripe or PayPal. Check whether they can onboard a Moroccan business directly; otherwise a payment facilitator or a company abroad may be needed. Also check foreign-currency settlement rules from Bank Al-Maghrib / the Office des Changes.

To add one, implement `PaymentProvider` and register it in `payments.module.ts` under a new `PAYMENT_PROVIDER` value. Webhooks arrive at `POST /payments/webhooks/:provider` with the raw body available for signature checks.

## Not done yet

- Image uploads (pages use generated pattern placeholders for now)
- Emails (order confirmations, verification results)
- Shipping rates and carriers, taxes, refunds
- A live exchange-rate feed
- Cooperative dashboard on mobile (owners can update order status, but editing the profile and products is web only)
- Rate limiting, security headers and production deployment setup
- On Android/iOS, switching to or from Arabic needs an app restart for RTL to apply
