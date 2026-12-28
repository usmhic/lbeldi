# AGENTS.md

Guidance for AI coding agents (and people) working in this repository. Read it before you change
anything. Longer explanations live in [docs/](docs/); this file is the short, practical version.

## What this is

Lbeldi is a marketplace for Moroccan cooperatives: story pages, a shop, a cart, orders and card
payments (CMI), in English, French, Spanish and Arabic (right to left). It is a pnpm + Turborepo
monorepo:

```
apps/api         NestJS 12 REST API, Prisma 7, PostgreSQL 16 (Swagger at /docs)
apps/web         Next.js 16 App Router, React 19, next-intl, Tailwind 4; Playwright tests in e2e/
apps/mobile      Expo 58 app (expo-router) for Android and iOS
packages/shared  zod schemas, DTO types, currency, catalog constants, UI translations
examples/        runnable API client example (run in CI)
docs/            development, architecture, scaling, configuration, deployment, payments, tutorial
docs/site        The website on GitHub Pages: the pitch in four languages, technical pages in English (README.md there)
docs/openapi.json  The API's description; run `pnpm openapi` after changing an endpoint
```

## Setup and commands

Node 22 (`.nvmrc`), pnpm 10 (`corepack enable`), Docker for PostgreSQL.

```bash
pnpm install
pnpm db:up                                   # PostgreSQL in Docker, no password, 127.0.0.1:5432
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
pnpm --filter @lbeldi/shared build           # the apps import its built output: build it first
pnpm db:migrate && pnpm db:seed              # the seed prints the demo password
pnpm dev                                     # API :4000, website :3000
```

| Task                    | Command                                                                 |
| ----------------------- | ----------------------------------------------------------------------- |
| Everything CI checks    | `pnpm check` (lint, format check, typecheck, tests) and `pnpm build`    |
| One package             | `pnpm --filter @lbeldi/<api\|web\|mobile\|shared> <script>`             |
| API tests               | `pnpm --filter @lbeldi/api test` (needs the database from `pnpm db:up`) |
| Browser tests           | `E2E_PASSWORD=<demo password> pnpm e2e` against a running, seeded stack |
| Fix formatting and lint | `pnpm format` and `pnpm lint:fix`                                       |
| New migration           | `pnpm db:migrate` after editing `apps/api/prisma/schema.prisma`         |
| Whole stack in Docker   | `SEED_DEMO_PASSWORD=choose-one docker compose up --build --wait`        |

The Prisma client is generated into `apps/api/src/generated/` (git-ignored) by the API's `dev`,
`build`, `test` and `typecheck` scripts. If imports from it fail, run one of those.

## Conventions

- **TypeScript strict everywhere.** No `any` unless a library forces it; ESLint and Prettier
  (printWidth 100, single quotes, trailing commas) must pass with zero warnings.
- **Validation lives in `packages/shared/src/schemas.ts`.** The API validates bodies with
  `new ZodPipe(schema)` and documents them with `@ApiZodBody(schema)`; the web and mobile forms
  reuse the same schemas and inferred types. Response shapes are in `types.ts`.
- **Money is an integer number of MAD centimes.** Never use floats for money. Other currencies are
  display only (`currency.ts`); the charge is always in MAD.
- **Text written by cooperatives** is stored per language (`{ en, fr, es, ar }`) and read with
  `localize()`.
- **Interface text** lives in `packages/shared/src/messages/`. Add every key to `en.ts` and to
  `fr.ts`, `es.ts` and `ar.ts` (the compiler checks they match). Check Arabic layouts (RTL).
- **API routes are public unless decorated** with `@Auth()` (any signed-in user) or
  `@Auth('COOP_OWNER', 'ADMIN')` (those roles). Get the user with `@CurrentUser()`.
- **One NestJS module per feature** under `apps/api/src/<feature>/` (controller, service, module).
  Map database rows to shared DTOs in `common/mappers.ts`.
- **Brand**: logo files are in `assets/brand/` (`pnpm icons` redraws the icons), and colours and type
  in `apps/web/src/app/globals.css` and `apps/mobile/src/ui/theme.ts`, with the same values. The rules
  are in [docs/brand.md](docs/brand.md).
- **Web pages** live under `apps/web/src/app/[locale]/`. Public pages are server components that
  fetch from the API; signed-in pages are client components. Use links from `src/i18n/navigation.ts`
  so the language prefix is kept.
- **Settings are environment variables**, read in `apps/api/src/config.ts`. A new variable goes in
  `docs/configuration.md`. The `.env.example` files stay minimal: add it there only when most people
  must set it.
- **New infrastructure is opt-in**: an env switch whose default keeps today's behaviour, and an
  optional compose profile (see `storage` in `docker-compose.yml`).
- **Commits**: Conventional Commits (`feat(api): …`, `fix(web): …`, `docs: …`). PRs go to `main`.

## Before you open a pull request

1. `pnpm check` and `pnpm build` pass.
2. Behaviour changes have tests: API in `apps/api/test/` (HTTP, real database) or next to the
   code (`*.test.ts`), shared logic in `packages/shared/src/*.test.ts`, user flows in
   `apps/web/e2e/`.
3. Docs, `.env.example` files and `CHANGELOG.md` ("Unreleased") are updated for anything a user
   or a deployer would notice.
4. UI changes are checked at phone width (360 px) and desktop, in English and Arabic.

## Never

- Add a dependency whose licence conflicts with the AGPL or with selling a commercial licence. MIT, BSD,
  ISC, Apache-2.0, MPL-2.0 and LGPL are fine; GPL, AGPL and non-commercial ones are not.
- Commit secrets, real credentials or personal data. Demo and CI values must look obviously fake.
- Edit a migration that is already on `main`; add a new one.
- Skip, delete or weaken a test to make CI pass.
- Rename or remove an env variable, route, API field or database column without a migration path
  and a CHANGELOG entry under "Breaking".
- Add a service (queue, cache, search…) that the default setup requires. See
  [docs/scaling.md](docs/scaling.md) for when each is worth it.
- Move real money in tests or examples: use `PAYMENT_PROVIDER=mock`.

## Where to read more

[Tutorial](docs/tutorial/README.md) · [Architecture](docs/architecture.md) ·
[Scaling and hosting](docs/scaling.md) · [Development](docs/development.md) ·
[Configuration](docs/configuration.md) · [Contributing](CONTRIBUTING.md)
