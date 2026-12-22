# @lbeldi/web

The Lbeldi website: Next.js (App Router) with next-intl and Tailwind CSS, in English, French,
Spanish and Arabic (right to left). Buyers browse and order; cooperative owners and admins work in
the dashboard.

## Run it

Start the API first (see [apps/api](../api)), then from the repository root:

```bash
cp apps/web/.env.example apps/web/.env.local
pnpm dev:web                                # http://localhost:3000
```

| Script           | What it does                                                              |
| ---------------- | ------------------------------------------------------------------------- |
| `dev`            | Development server on port 3000                                           |
| `build`, `start` | Production build (standalone output, used by the Docker image) and server |
| `test`           | Unit tests (cart logic)                                                   |
| `e2e`            | Playwright browser tests against a running, seeded stack                  |
| `typecheck`      | Type check                                                                |

Settings: [`.env.example`](.env.example) and [docs/configuration.md](../../docs/configuration.md).
The API address for browsers is read when the server starts, so one build works anywhere.

## Layout

```
src/
  app/[locale]/       pages, one folder per route, under the language prefix (/en, /fr, /es, /ar)
    (account)/        sign-in, registration, orders, the cooperative dashboard and admin
  components/         shared UI; dashboard/ holds the cooperative dashboard panels and forms
  i18n/               locales, routing and message loading for next-intl
  lib/                API client, cart storage and display currency
  proxy.ts            picks the visitor's language and keeps it in the URL
e2e/                  Playwright tests (desktop and phone sizes) and their helpers
Dockerfile            production image
```

Interface text lives in [`@lbeldi/shared`](../../packages/shared/src/messages), so the website
and the app use the same translations. The browser tests are described in
[docs/development.md](../../docs/development.md#browser-tests).
