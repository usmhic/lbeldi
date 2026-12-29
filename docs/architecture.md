# Architecture

Lbeldi is a TypeScript monorepo with three apps that share one package. This page explains how
the code is organised. [Scaling and hosting](./scaling.md) explains how to run it in production
and grow it, and the [tutorial](./tutorial/README.md) walks through it hands-on.

```mermaid
flowchart LR
  browser[Browser] --> web[Website<br/>Next.js]
  phone[Phone] --> mobile[Mobile app<br/>Expo]
  web -- REST + JWT --> api[API<br/>NestJS]
  browser -- REST + JWT --> api
  mobile -- REST + JWT --> api
  api --> db[(PostgreSQL)]
  api --> files[(Photo storage)]
  api --> smtp[SMTP]
  api <--> cmi[CMI payment gateway]
  shared[[packages/shared]] -.-> web & mobile & api
```

| Part       | Path              | Technology                                               |
| ---------- | ----------------- | -------------------------------------------------------- |
| API        | `apps/api`        | NestJS 12, Prisma 7, PostgreSQL 16                       |
| Website    | `apps/web`        | Next.js 16 (App Router), React 19, next-intl, Tailwind 4 |
| Mobile app | `apps/mobile`     | Expo 58, React Native, expo-router                       |
| Shared     | `packages/shared` | TypeScript and zod                                       |

pnpm workspaces link the packages, and Turborepo runs scripts in dependency order (`shared`
builds before the apps that use it).

## Why these choices

- **One language end to end.** Types, validation and translations are written once in
  `packages/shared` and used by the API, the website and the app, so a field added to a form is
  checked the same way everywhere.
- **NestJS and Prisma** give the API a conventional module structure, dependency injection,
  OpenAPI docs and typed database access with versioned migrations.
- **Next.js** renders story and product pages on the server, which keeps them fast and
  indexable by search engines. next-intl handles the four languages and right-to-left Arabic.
- **Expo** builds real native Android and iOS apps from one codebase, with native navigation and
  the system browser for card payments.

## Shared package

`packages/shared` holds:

- `locales.ts`: the four languages (`en`, `fr`, `es`, `ar`), text direction, and `localize()`
  for content stored per language with fallbacks.
- `currency.ts`: prices are integers in MAD centimes. Display conversion to EUR, USD and GBP
  uses rates from the API; the charge is always in MAD.
- `catalog.ts`: regions, product categories, order statuses and which status changes are allowed.
- `schemas.ts`: zod schemas for every request body. The API validates with them and the clients
  reuse the inferred types.
- `selling.ts`: a cooperative's first steps and its figures, the same on the website and the phone.
- `types.ts`: response types (`ProductDto`, `OrderDto`, …).
- `messages/`: every interface string in four languages. `en.ts` defines the shape and the other
  languages must match it, which the compiler checks.

## Three kinds of people

| Who             | Website                                        | Phone app                        | API                         |
| --------------- | ---------------------------------------------- | -------------------------------- | --------------------------- |
| Buyers          | The shop                                       | Tabs for browsing and buying     | `/products`, `/checkout`, … |
| Cooperatives    | `/dashboard`: overview, orders, products, …    | The same work, in its own tabs   | `/me/…`                     |
| The Lbeldi team | `/admin`: overview, reviews, orders, people, … | Nothing: the panel is on the web | `/admin/…`                  |

One account, one app and one website serve them all. The role on the account decides what the API
allows; the website and the app only decide what to show. A buyer can open a cooperative later with
the same account, and a cooperative can still shop.

## API

Each feature is a NestJS module under `apps/api/src`:

| Module         | Responsibility                                                                         |
| -------------- | -------------------------------------------------------------------------------------- |
| `auth`         | Registration, sign-in, JWT, the global `AuthGuard` and the `@Auth(...roles)` decorator |
| `cooperatives` | Public cooperative pages and the owner's profile and story                             |
| `products`     | Public catalog and the owner's product management                                      |
| `orders`       | Checkout, payment results, buyer orders, cooperative order handling                    |
| `payments`     | The `PaymentProvider` interface, the mock provider and CMI                             |
| `admin`        | Everything the admin panel does: figures, reviews, accounts, products, orders, the log |
| `uploads`      | Photo uploads: validation, re-encoding with sharp, storage                             |
| `mail`         | Email sending and the notification templates                                           |
| `rates`        | Exchange rates and shop settings for the clients                                       |
| `health`       | `GET /health` for load balancers and container checks                                  |

Cross-cutting pieces live in `bootstrap.ts` (CORS, security headers, body limits, static
photos, OpenAPI at `/docs`) and `app.module.ts` (rate limiting, global guards).

### Data model

```mermaid
erDiagram
  User ||--o| Cooperative : owns
  Cooperative ||--o{ StorySection : tells
  Cooperative ||--o{ Product : sells
  User ||--o{ Checkout : pays
  Checkout ||--|{ Order : "is split into"
  Cooperative ||--o{ Order : receives
  Order ||--|{ OrderItem : contains
  Product ||--o{ OrderItem : "is bought as"
```

- A **user** is a `BUYER`, `COOP_OWNER` or `ADMIN`, and has a preferred language for emails.
  Admins can suspend an account; the guard reads the account on every request, so a suspension or a
  new role counts at once, whatever the token says.
- A **cooperative** is `PENDING` until an admin marks it `VERIFIED` (or `REJECTED` /
  `SUSPENDED`). Only verified cooperatives and their products are public, and an admin can hide a
  single product with a reason that its cooperative reads.
- Text that cooperatives write (tagline, story, product titles) is stored as JSON with one entry
  per language.
- An **audit entry** keeps what an admin did, to whom and when, with a copy of the names so that it
  still reads well after a deletion.
- A **checkout** is one payment. It is split into one **order** per cooperative, because each
  cooperative ships its own parcel.

### Order lifecycle

```mermaid
stateDiagram-v2
  [*] --> PENDING_PAYMENT: checkout
  PENDING_PAYMENT --> PAID: payment succeeded
  PENDING_PAYMENT --> CANCELLED: payment failed
  PAID --> PROCESSING
  PAID --> CANCELLED
  PROCESSING --> SHIPPED
  PROCESSING --> CANCELLED
  SHIPPED --> DELIVERED
```

Stock is reserved when the checkout is created and given back when an order is cancelled.
Payment results are applied once, whether they arrive by gateway callback or by the buyer's
return, and status changes are guarded so two people moving the same order cannot both succeed.

Emails go out after the database change has been committed and never block the request: the
buyer when an order is paid and shipped, each cooperative when it receives a paid order, and the
cooperative owner when an admin reviews their cooperative.

### Photos

`POST /uploads` accepts JPEG, PNG, WebP, AVIF, GIF, TIFF and HEIF. The API re-encodes every
photo to WebP with sharp, limits it to 2000 px, applies the camera rotation and removes all
metadata (including GPS position), then stores it under a random name. Storage is behind the
`FileStorage` interface (`uploads/storage.ts`) with two implementations, chosen by
`STORAGE_DRIVER`: `local` writes to a folder that the API serves at `/uploads`, and `s3` writes to
S3-compatible object storage (AWS S3, Cloudflare R2, SeaweedFS…) so that several API containers
can share the photos and a CDN can serve them.

## Website

- `src/app/[locale]/…` holds the pages. Every URL starts with the language (`/fr/shop`).
- Public pages (home, shop, cooperative stories, products) are server components that fetch
  from the API. Account pages (cart, checkout, orders, cooperative dashboard, admin) are client
  components that use the signed-in user's token.
- Two layouts share the languages and the session: `(site)` has the shop's header and footer, and
  `(workspace)` the sidebar of the dashboard and the admin panel (`components/workspace/`: the shell,
  tables, filters, dialogs and the sales chart, used by both).
- `src/components/providers.tsx` keeps the session, the cart (in `localStorage`) and the
  display currency.
- The design tokens (colours, radii, fonts) are in `src/app/globals.css`; see the
  [brand guide](./brand.md).

## Mobile app

- `app/` uses expo-router. It opens on one of three places: `welcome.tsx` asks what brings someone
  here, `(tabs)/` is the app of a buyer and `sell/` that of a cooperative. `homeFor()` in
  `src/domain/mode.ts` decides, and guards in `app/_layout.tsx` keep the other two closed.
- `edit/` holds a cooperative's forms, above the tabs like the pages of products and cooperatives.
- `src/` is in layers, `parts`, `ui`, `state`, `api`, `device` and `domain`, each only using the ones
  after it. ESLint refuses anything else.
- `src/state/store.tsx` holds the session (token in the secure store), cart, language and currency.
- `src/ui/theme.ts` mirrors the website's design tokens and adds a dark palette.
- Tabs, headers, search, settings, pickers and icons are the phone's own, through expo-router and
  `@expo/ui`; see [the app's README](../apps/mobile/README.md#native-first).
- It only talks to an API over HTTPS, except in development.
- Card payments open CMI's page in the system browser sheet.

The admin panel is on the website only, and so are the chapters of a cooperative's story.
