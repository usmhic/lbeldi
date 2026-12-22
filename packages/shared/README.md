# @lbeldi/shared

Code shared by the Lbeldi API, website and mobile app, so they agree on data shapes, validation,
prices and wording.

| File              | What it holds                                                               |
| ----------------- | --------------------------------------------------------------------------- |
| `src/types.ts`    | DTOs the API returns and the apps read                                      |
| `src/schemas.ts`  | zod schemas for every request body, used by the API and by forms            |
| `src/currency.ts` | Prices in MAD centimes, display currencies and formatting                   |
| `src/locales.ts`  | The four languages, right-to-left detection and `localize()` for content    |
| `src/catalog.ts`  | Categories, regions, roles, statuses and the allowed order status changes   |
| `src/messages/`   | Interface text: `en.ts` defines the keys; `fr`, `es` and `ar` must match it |

Build it once before running the apps (`pnpm --filter @lbeldi/shared build`), or keep
`pnpm --filter @lbeldi/shared dev` running while you change it. Tests: `pnpm --filter @lbeldi/shared test`.
