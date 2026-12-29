# Development guide

This guide covers working on Lbeldi from source. To only try it, the Docker quick start in the
[README](../README.md#quick-start-with-docker) is faster.

## Prerequisites

- **Node.js 22** (see `.nvmrc`). `nvm use` picks it up.
- **pnpm 10**. Run `corepack enable` once and Node installs the version pinned in `package.json`.
- **Docker**, for PostgreSQL and Mailpit. You can use your own PostgreSQL 16 instead.
- For the mobile app: the **Expo Go** app on a phone, or an Android emulator / iOS simulator.

Or skip the setup: the repository has a [dev container](../.devcontainer/devcontainer.json) with
Node 22, pnpm and Docker already installed. Open the folder in VS Code with the Dev Containers
extension ("Reopen in Container"), or start a GitHub Codespace, and continue with the first run
below. The recommended editor extensions (ESLint, Prettier, Prisma, Tailwind CSS, Vitest,
Playwright) are listed in `.vscode/extensions.json`.

## First run

```bash
pnpm install
pnpm db:up                                   # PostgreSQL on localhost:5432
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
pnpm --filter @lbeldi/shared build           # the apps import the built shared package
pnpm db:migrate                              # create the tables
pnpm db:seed                                 # demo cooperatives, products and accounts
pnpm dev                                     # API on :4000, web on :3000, shared in watch mode
```

- Website: <http://localhost:3000>
- API: <http://localhost:4000>, with interactive docs at <http://localhost:4000/docs>

The seed prints the demo password unless you set `SEED_DEMO_PASSWORD` in `apps/api/.env`.
The demo accounts are listed in the [README](../README.md#demo-accounts).

### Emails

By default the API only writes emails to its console (`MAIL_TRANSPORT=log`). To see them as a
buyer would, start Mailpit and point the API at it:

```bash
docker compose up -d mail
# in apps/api/.env
MAIL_TRANSPORT=smtp
SMTP_URL=smtp://localhost:1025
```

Open <http://localhost:8025> to read them. Templates live in `apps/api/src/mail/templates.ts`, one
per language.

### Mobile app

```bash
cp apps/mobile/.env.example apps/mobile/.env
# on a phone, set EXPO_PUBLIC_API_URL to your computer's LAN address, e.g. http://192.168.1.20:4000
pnpm dev:mobile
```

Scan the QR code with Expo Go, or press `a` (Android) or `i` (iOS). Add your LAN address to
`CORS_ORIGINS` in `apps/api/.env` only if you use Expo's web target.

## Scripts

Run these from the repository root.

| Command           | What it does                                                     |
| ----------------- | ---------------------------------------------------------------- |
| `pnpm dev`        | API, website and the shared package in watch mode                |
| `pnpm dev:api`    | Only the API                                                     |
| `pnpm dev:web`    | Only the website                                                 |
| `pnpm dev:mobile` | The Expo development server                                      |
| `pnpm build`      | Builds every package                                             |
| `pnpm typecheck`  | TypeScript in every package                                      |
| `pnpm lint`       | ESLint, with no warnings allowed                                 |
| `pnpm format`     | Prettier (`pnpm format:check` only checks)                       |
| `pnpm test`       | Unit tests, and API end-to-end tests when `DATABASE_URL` is set  |
| `pnpm e2e`        | Browser tests against a running website (see below)              |
| `pnpm check`      | Lint, format check, typecheck and tests, as CI runs them         |
| `pnpm db:up`      | PostgreSQL in Docker                                             |
| `pnpm db:migrate` | Applies migrations, and creates one when `schema.prisma` changed |
| `pnpm db:seed`    | Loads the demo data                                              |
| `pnpm icons`      | Regenerates app icons and favicons from `assets/brand/`          |

## Tests

| Where             | Tool       | What it covers                                                                  |
| ----------------- | ---------- | ------------------------------------------------------------------------------- |
| `packages/shared` | Vitest     | Currency maths, order transitions, translations, schemas                        |
| `apps/api`        | Vitest     | Unit tests, plus HTTP tests with Supertest against a real database              |
| `apps/web`        | Vitest     | Helpers                                                                         |
| `apps/web/e2e`    | Playwright | Buying, a cooperative's first steps and work, and the admin panel, in two sizes |
| `examples/`       | tsx        | The API client example runs a full order in CI                                  |

The API's HTTP tests need PostgreSQL. With `pnpm db:up` running, `DATABASE_URL` from
`apps/api/.env` is enough. Each test run uses its own data, so you can keep your seeded database.

The S3 photo storage test also runs against a real S3-compatible server when
`S3_TEST_ENDPOINT` is set, as in CI:

```bash
docker run -d --name lbeldi-s3 -p 8333:8333 chrislusf/seaweedfs:4.59 server -s3 -dir=/data
S3_TEST_ENDPOINT=http://localhost:8333 pnpm --filter @lbeldi/api test
```

### Browser tests

The browser tests sign in with the demo accounts, so they need a seeded stack and its password:

```bash
docker compose up --build --detach --wait                 # or pnpm dev with a seeded database
pnpm --filter @lbeldi/web exec playwright install chromium  # once
E2E_PASSWORD=<demo password> pnpm e2e
```

Set `E2E_BASE_URL` (and `E2E_API_URL` for its API) to test another address, and `SCREENSHOTS=1` to save the screenshots used in
the README to `apps/web/screenshots/`. CI runs them against the Docker stack on every pull request
and keeps the screenshots as a build artifact.

To refresh the README images in `docs/images/`, push a branch named `screenshots/<anything>`. The
Screenshots workflow runs the tests on it, commits the new images to that branch, and you merge it
into `main` with a pull request.

## Database changes

1. Edit `apps/api/prisma/schema.prisma`.
2. Run `pnpm db:migrate` and give the migration a short name. Commit the new folder in
   `apps/api/prisma/migrations/` with your change.
3. Update `prisma/seed.ts` if the demo data needs the new field.

Never edit a migration that is already on `main`; add a new one instead.

## Translations

Every interface string lives in `packages/shared/src/messages/`, one file per language. `en.ts`
defines the keys, and TypeScript fails the build when `fr.ts`, `es.ts` or `ar.ts` misses one. When
you add a string, add it in all four languages, and check Arabic pages for layout: they are right
to left. Content written by cooperatives (stories, product titles) is stored per language in the
database and falls back to another language when a translation is missing.

## Project layout

See [architecture.md](architecture.md) for how the parts fit together, and
[configuration.md](configuration.md) for every environment variable.
