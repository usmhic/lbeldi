# API client example

A TypeScript script that talks to the Lbeldi API with plain `fetch` and the shared types from
[`@lbeldi/shared`](../../packages/shared). It:

1. checks `GET /health`,
2. lists cooperatives and products,
3. signs in as the demo buyer,
4. buys one product through the **mock** payment provider (no money moves),
5. lists the buyer's orders.

Only run it against a local or test installation, because it places an order.

## Run it

From the repository root:

```sh
docker compose up --build --detach --wait
docker compose logs migrate      # shows the demo password
pnpm install
pnpm --filter @lbeldi/shared build
LBELDI_PASSWORD=<demo password> pnpm --filter @lbeldi/example-api-client start
```

The order confirmation emails land in Mailpit at <http://localhost:8025>.

## Settings

Copy `.env.example` to `.env` in this folder, or set the variables in your shell.

| Variable          | Default                 | Meaning                 |
| ----------------- | ----------------------- | ----------------------- |
| `LBELDI_API_URL`  | `http://localhost:4000` | API to call             |
| `LBELDI_EMAIL`    | `buyer@lbeldi.test`     | Account to sign in with |
| `LBELDI_PASSWORD` | `SEED_DEMO_PASSWORD`    | Its password (required) |
