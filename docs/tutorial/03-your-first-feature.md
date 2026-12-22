# 3. Your first feature: a new product category

Cooperatives in the Drâa valley grow some of the best dates in the world, and Lbeldi has nowhere
to put them. Let's add a **Dates** category. It's a small change that crosses every layer: shared
code, translations, tests, the API, the website and the app. And the compiler and the tests will
guide you the whole way.

## Set up

Use the stack from chapter 1 for its database, but run the apps from your code so you see your
changes:

```bash
docker compose stop api web                  # frees ports 3000 and 4000; the database keeps running
git switch -c tutorial/dates
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

## Step 1: say what you want, and watch a test fail

Categories are listed once, in `packages/shared/src/catalog.ts`. Add `'dates'` to the end of
`PRODUCT_CATEGORIES`:

```ts
  'crafts',
  'dates',
] as const;
```

Now run the shared tests:

```bash
pnpm --filter @lbeldi/shared test
```

> **You should see** one failing test: `categories.dates in en: expected undefined to be truthy`.

That's the "catalog labels" test in `packages/shared/src/shared.test.ts` doing its job: every
category needs a name that buyers can read, in every language. Red is good. Red means the safety
net works.

## Step 2: name it, and let the compiler find the rest

Open `packages/shared/src/messages/en.ts`, find `categories`, and add:

```ts
    dates: 'Dates',
```

Then ask TypeScript what's still missing:

```bash
pnpm --filter @lbeldi/shared typecheck
```

> **You should see** three errors: `Property 'dates' is missing` in `ar.ts`, `es.ts` and `fr.ts`.

`en.ts` defines the shape of every translation file, so the compiler won't let a language fall
behind. Add the name in each one:

| File    | Line                |
| ------- | ------------------- |
| `fr.ts` | `dates: 'Dattes',`  |
| `es.ts` | `dates: 'Dátiles',` |
| `ar.ts` | `dates: 'تمور',`    |

Run the typecheck and the tests again. Both pass. Green!

## Step 3: what about the database?

You didn't write a migration, and you don't need one. Open `apps/api/prisma/schema.prisma` and
find `category` on `Product`: it's a plain `String`. The list of allowed values lives in one
place, the shared zod schema (`category: z.enum(PRODUCT_CATEGORIES)` in `schemas.ts`), which the
API uses to validate every product it saves. So the API now accepts `dates`, and still rejects
`bananas`.

## Step 4: see it everywhere

Build the shared package (the apps use its built output) and start the API and the website:

```bash
pnpm --filter @lbeldi/shared build
pnpm dev
```

- <http://localhost:3000/en>: **Shop by category** now ends with _Dates_. Switch to Arabic and it
  says تمور.
- Sign in as `tamount@lbeldi.test` (password `tutorial-only`), open **Products**, edit a product:
  _Dates_ is in the category list. Save it, then filter the shop by Dates.
- Optional: `pnpm dev:mobile` in another terminal. The app's Shop tab has the new filter too,
  because it reads the same list.

You changed one list and four translation files, and the website, the API's validation, the API
docs and the mobile app all followed.

## Step 5: check like CI does

```bash
pnpm check
```

This runs lint, the format check, every typecheck and every test, the same as CI on a pull
request. (The API tests use the database that is still running in Docker.)

## Clean up

This was practice, so throw it away:

```bash
git switch -                   # back to the branch you came from
git branch -D tutorial/dates
pnpm --filter @lbeldi/shared build
docker compose start api web   # if you want the Docker stack back
```

If you'd like a real Dates category in Lbeldi, open an issue first: a category is a product
decision as much as a code change.

## Quiz

<details>
<summary>1. You add a category to <code>catalog.ts</code> but forget the Spanish name. What
stops you?</summary>

Two things: `pnpm typecheck` fails because `es.ts` no longer matches the shape of `en.ts`, and the
"catalog labels" test fails. CI runs both on every pull request.

</details>

<details>
<summary>2. Why didn't the website need any change?</summary>

It never lists categories itself. The home page, the shop filter and the product editor all loop
over `PRODUCT_CATEGORIES` from `@lbeldi/shared` and look up the name in the messages.

</details>

<details>
<summary>3. Which change would need a database migration?</summary>

Anything that changes `schema.prisma`: a new column, table or index. Run `pnpm db:migrate`, give
it a name, and commit the new folder in `prisma/migrations/`.

</details>

Next: [4. Where to go next](04-next-steps.md)
