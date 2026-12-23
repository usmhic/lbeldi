# Configuration

Every setting is an environment variable. Each `.env.example` holds only what you are likely
to set; every other variable has a default and is listed here:

| File                               | Copy to                    | Used by                                                  |
| ---------------------------------- | -------------------------- | -------------------------------------------------------- |
| `.env.example`                     | `.env`                     | `docker compose` (see [below](#docker-compose-root-env)) |
| `apps/api/.env.example`            | `apps/api/.env`            | the API, its seed and its tests                          |
| `apps/web/.env.example`            | `apps/web/.env.local`      | the website                                              |
| `apps/mobile/.env.example`         | `apps/mobile/.env`         | the mobile app                                           |
| `examples/api-client/.env.example` | `examples/api-client/.env` | the API client example                                   |

Never commit a real secret. `.env` files are ignored by git.

## API (`apps/api`)

| Variable               | Default                                       | Required          | Meaning                                                                                                                                                                    |
| ---------------------- | --------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`         | `postgresql://lbeldi@localhost:5432/lbeldi`   | yes in production | PostgreSQL connection string.                                                                                                                                              |
| `JWT_SECRET`           | a development-only value                      | yes in production | Signs sign-in tokens (valid 7 days). With `NODE_ENV=production` the API refuses to start unless it is at least 32 characters. Generate one with `openssl rand -base64 48`. |
| `NODE_ENV`             | unset                                         | no                | `production` turns on the checks above and disables the mock payment provider.                                                                                             |
| `PORT`                 | `4000`                                        | no                | Port the API listens on.                                                                                                                                                   |
| `CORS_ORIGINS`         | `http://localhost:3000,http://localhost:8081` | no                | Comma-separated origins allowed to call the API (the website, Expo web).                                                                                                   |
| `WEB_URL`              | `http://localhost:3000`                       | yes in production | Public address of the website, used in emails and payment return links.                                                                                                    |
| `API_PUBLIC_URL`       | `http://localhost:$PORT`                      | yes in production | Public address of the API, used for photo links and payment callbacks.                                                                                                     |
| `TRUST_PROXY`          | off                                           | behind a proxy    | Express `trust proxy` setting: `true`, a number of proxy hops (usually `1`) or a list of addresses. Needed so rate limits see real client addresses.                       |
| `RATE_LIMIT`           | `300`                                         | no                | Requests per minute per client address, across the API.                                                                                                                    |
| `AUTH_RATE_LIMIT`      | `10`                                          | no                | Requests per minute per address to sign in and register.                                                                                                                   |
| `PAYMENT_PROVIDER`     | `mock`                                        | no                | `mock` or `cmi`. See [payments](./payments.md).                                                                                                                            |
| `ALLOW_MOCK_PAYMENTS`  | unset                                         | no                | Set to `true` to allow the mock provider with `NODE_ENV=production`, for a demo site only.                                                                                 |
| `CMI_CLIENT_ID`        | empty                                         | with `cmi`        | Merchant id from CMI.                                                                                                                                                      |
| `CMI_STORE_KEY`        | empty                                         | with `cmi`        | Store key from CMI. Secret.                                                                                                                                                |
| `CMI_GATEWAY_URL`      | CMI's test gateway                            | no                | Set to the production address CMI gives you when going live.                                                                                                               |
| `EXCHANGE_RATES`       | built-in rates                                | no                | Display rates per 1 MAD, for example `EUR:0.092,USD:0.1,GBP:0.079`. Charges are always in MAD.                                                                             |
| `STORAGE_DRIVER`       | `local`                                       | no                | `local` keeps photos in `UPLOAD_DIR`; `s3` stores them in S3-compatible object storage, needed to run more than one API server. See [scaling](./scaling.md).               |
| `UPLOAD_DIR`           | `uploads`                                     | no                | Folder for uploaded photos, served at `/uploads`. Use a persistent volume in production. The Docker image uses `/data/uploads`.                                            |
| `S3_BUCKET`            | empty                                         | with `s3`         | Bucket for photos.                                                                                                                                                         |
| `S3_PUBLIC_URL`        | empty                                         | with `s3`         | Address where browsers read the photos, usually a CDN or the bucket's public URL. Photo URLs are this plus a random name.                                                  |
| `S3_REGION`            | `us-east-1`                                   | no                | Region of the bucket (`auto` for Cloudflare R2).                                                                                                                           |
| `S3_ENDPOINT`          | empty (AWS S3)                                | for non-AWS       | Endpoint of an S3-compatible service, for example `https://<account>.r2.cloudflarestorage.com`.                                                                            |
| `S3_ACCESS_KEY_ID`     | empty                                         | no                | Access key. Leave it and the secret empty to use the default AWS credential chain.                                                                                         |
| `S3_SECRET_ACCESS_KEY` | empty                                         | no                | Secret key. Secret.                                                                                                                                                        |
| `S3_FORCE_PATH_STYLE`  | `false`                                       | self-hosted       | `true` for services that need `http://host/bucket/key` addresses, such as SeaweedFS.                                                                                       |
| `UPLOAD_MAX_MB`        | `8`                                           | no                | Largest accepted photo before processing.                                                                                                                                  |
| `MAIL_TRANSPORT`       | `log`                                         | no                | `log` writes emails to the console; `smtp` sends them.                                                                                                                     |
| `SMTP_URL`             | empty                                         | with `smtp`       | For example `smtps://user:password@smtp.example.com:465`.                                                                                                                  |
| `MAIL_FROM`            | `Lbeldi <no-reply@lbeldi.localhost>`          | with `smtp`       | Sender of every email. Use an address your mail provider lets you send from.                                                                                               |
| `APP_VERSION`          | the version in `package.json`                 | no                | Reported by `/health` and the API docs.                                                                                                                                    |
| `SEED_DEMO_PASSWORD`   | random, printed by the seed                   | no                | Password for the demo accounts created by `pnpm db:seed`.                                                                                                                  |

## Website (`apps/web`)

| Variable         | Default                 | Meaning                                                                                                                                                                        |
| ---------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `PUBLIC_API_URL` | `http://localhost:4000` | API address that visitors' browsers use. Read when the server starts, so one build or image works anywhere. `NEXT_PUBLIC_API_URL` is accepted too, but is fixed at build time. |
| `API_URL`        | `PUBLIC_API_URL`        | How the website's server reaches the API, if different (for example `http://api:4000` inside Docker).                                                                          |
| `SITE_URL`       | `http://localhost:3000` | Public address of the website, used in `/sitemap.xml` and `/robots.txt`. Set it in production so search engines find every cooperative and product in all four languages.      |
| `PORT`           | `3000`                  | Port of the server in the Docker image. `pnpm dev` and `pnpm start` always use 3000.                                                                                           |

## Mobile app (`apps/mobile`)

| Variable              | Default                 | Meaning                                                                                                                                 |
| --------------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `EXPO_PUBLIC_API_URL` | `http://localhost:4000` | API address. On a phone, use your computer's LAN address (for example `http://192.168.1.20:4000`), not `localhost`. Built into the app. |

## Docker compose (root `.env`)

| Variable             | Default | Meaning                                                                                                               |
| -------------------- | ------- | --------------------------------------------------------------------------------------------------------------------- |
| `SEED_DEMO_DATA`     | `true`  | Load the demo cooperatives, products and accounts into an empty database. Existing data is never touched.             |
| `SEED_DEMO_PASSWORD` | random  | Password for the demo accounts. `docker compose logs migrate` shows it when it is random.                             |
| `STORAGE_DRIVER`     | `local` | `s3` keeps photos in the SeaweedFS service of the optional `storage` profile (`docker compose --profile storage up`). |
| `AUTH_RATE_LIMIT`    | `10`    | Sign-in and registration attempts per minute per address. CI raises it for the browser tests.                         |

## API client example (`examples/api-client`)

| Variable          | Default                 | Meaning                                             |
| ----------------- | ----------------------- | --------------------------------------------------- |
| `LBELDI_API_URL`  | `http://localhost:4000` | API to call. Use a local or test installation only. |
| `LBELDI_EMAIL`    | `buyer@lbeldi.test`     | Account to sign in with.                            |
| `LBELDI_PASSWORD` | `SEED_DEMO_PASSWORD`    | Its password. Required.                             |

## Browser tests (`apps/web`, `pnpm e2e`)

Set these in your shell; Playwright doesn't read `.env` files.

| Variable       | Default                 | Meaning                                                    |
| -------------- | ----------------------- | ---------------------------------------------------------- |
| `E2E_PASSWORD` | `SEED_DEMO_PASSWORD`    | Password of the demo accounts. Required.                   |
| `E2E_BASE_URL` | `http://localhost:3000` | Website to test.                                           |
| `E2E_API_URL`  | `http://localhost:4000` | API behind that website, used to set up test orders.       |
| `SCREENSHOTS`  | unset                   | Set to `1` to save screenshots to `apps/web/screenshots/`. |
