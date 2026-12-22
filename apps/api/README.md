# @lbeldi/api

The Lbeldi REST API: NestJS with Prisma and PostgreSQL. It serves the website and the mobile app,
and documents itself with Swagger at <http://localhost:4000/docs>.

## Run it

From the repository root (see [docs/development.md](../../docs/development.md) for the full setup):

```bash
pnpm db:up                                  # PostgreSQL in Docker
cp apps/api/.env.example apps/api/.env
pnpm --filter @lbeldi/shared build
pnpm db:migrate && pnpm db:seed             # the seed prints the demo password
pnpm dev:api                                # http://localhost:4000
```

| Script           | What it does                                                   |
| ---------------- | -------------------------------------------------------------- |
| `dev`            | Generates the Prisma client and runs the API with live reload  |
| `build`, `start` | Compiles to `dist/` and runs the compiled API                  |
| `test`           | Unit tests and end-to-end tests against the database           |
| `typecheck`      | Type checks the API and its tests                              |
| `db:migrate`     | Creates and applies a migration after a schema change          |
| `db:deploy`      | Applies pending migrations (production)                        |
| `db:seed`        | Loads the fictional demo data (`-- --if-empty` to skip if any) |
| `db:reset`       | Drops the database, re-applies migrations and seeds it         |

Settings are environment variables, listed in [`.env.example`](.env.example) and
[docs/configuration.md](../../docs/configuration.md).

## Layout

```
prisma/
  schema.prisma     data model
  migrations/       SQL migrations, applied in order
  seed.ts           fictional demo cooperatives, products and accounts
src/
  main.ts           starts the server; bootstrap.ts sets up security, CORS, Swagger and uploads
  config.ts         reads and checks the environment
  auth/             registration, sign-in (JWT), the global guard and role decorators
  cooperatives/     public cooperative pages and the owner's profile and story
  products/         catalog, search and the owner's products
  orders/           checkout (one order per cooperative), order history and status changes
  payments/         the PaymentProvider interface, the mock provider and CMI
  uploads/          photo uploads, re-encoded to WebP by sharp
  mail/             email templates in four languages and SMTP or log delivery
  admin/            cooperative verification
  rates/            display exchange rates and the payment mode
  health/           GET /health for load balancers and Docker
  common/           mappers from database rows to the shared DTOs, zod validation, slugs
  generated/        the Prisma client (generated, not committed)
test/               end-to-end tests against a real database
Dockerfile          `runtime` (API server) and `migrate` (migrations and demo data) images
```

Request and response shapes come from [`@lbeldi/shared`](../../packages/shared), so the API and
its clients agree on them. [docs/architecture.md](../../docs/architecture.md) explains the data
model and the order lifecycle.
