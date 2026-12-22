# Deployment

Lbeldi runs as two containers, the API and the website, next to a PostgreSQL database, an SMTP
service and a persistent folder (or volume) for photos. The mobile app is built separately with
Expo and talks to the same API.

The `docker-compose.yml` at the root is a local demo: it runs in development mode with mock
payments and a password-less database. Use it to try Lbeldi, not to host it.

## Images

The [Docker images workflow](../.github/workflows/docker.yml) publishes three images to GitHub
Container Registry:

| Image                           | What it runs                                     |
| ------------------------------- | ------------------------------------------------ |
| `ghcr.io/usmhic/lbeldi-api`     | the API server                                   |
| `ghcr.io/usmhic/lbeldi-migrate` | database migrations and demo data, then it exits |
| `ghcr.io/usmhic/lbeldi-web`     | the website                                      |

| Tag                         | Comes from                  | Platforms                    |
| --------------------------- | --------------------------- | ---------------------------- |
| `1.2.3`, `1.2` and `latest` | a version tag `v1.2.3`      | `linux/amd64`, `linux/arm64` |
| `main`                      | the latest commit on `main` | `linux/amd64`                |
| `sha-<commit>`              | one exact commit            | as above                     |

Use a version tag in production and the same one for all three images. Each image carries the
standard `org.opencontainers.image.*` labels (title, description, source, license, version and
commit), so `docker inspect` shows what it is and where it came from.

To build them yourself, from the repository root:

```sh
docker build -f apps/api/Dockerfile -t lbeldi-api:local .
docker build -f apps/api/Dockerfile --target migrate -t lbeldi-migrate:local .
docker build -f apps/web/Dockerfile -t lbeldi-web:local .
```

`docker compose up --build` builds the same three images under these names.

Both images run as the unprivileged `node` user and have a `HEALTHCHECK`.

| Image   | Port | Health check                                  | Persistent data                                      |
| ------- | ---- | --------------------------------------------- | ---------------------------------------------------- |
| API     | 4000 | `GET /health` (503 when the database is down) | `/data/uploads` (photos), unless `STORAGE_DRIVER=s3` |
| Website | 3000 | `GET /`                                       | none                                                 |
| Migrate | none | runs once and exits                           | none                                                 |

## Checklist

1. **Database.** PostgreSQL 16 or later with a strong password, or a managed database. Set
   `DATABASE_URL`, with `?sslmode=require` if your provider needs TLS.
2. **Migrations.** Before each new version of the API starts, apply migrations once:

   ```sh
   docker run --rm -e DATABASE_URL=… -e SEED_DEMO_DATA=false ghcr.io/usmhic/lbeldi-migrate:0.2
   ```

   Keep `SEED_DEMO_DATA=false` in production. The demo data is fictional.

3. **API environment.** At least:

   ```sh
   NODE_ENV=production
   DATABASE_URL=postgresql://…
   JWT_SECRET=…                     # openssl rand -base64 48
   WEB_URL=https://lbeldi.example
   API_PUBLIC_URL=https://api.lbeldi.example
   CORS_ORIGINS=https://lbeldi.example
   TRUST_PROXY=1                    # behind one reverse proxy
   PAYMENT_PROVIDER=cmi             # with CMI_CLIENT_ID and CMI_STORE_KEY
   MAIL_TRANSPORT=smtp
   SMTP_URL=smtps://…
   MAIL_FROM="Lbeldi <orders@lbeldi.example>"
   ```

   Mount a volume at `/data/uploads`, or keep photos in object storage with `STORAGE_DRIVER=s3`
   and the `S3_*` settings. Object storage is required to run more than one API container; see
   [scaling and hosting](./scaling.md). Every variable is described in
   [configuration](./configuration.md).

4. **Website environment.** `PUBLIC_API_URL=https://api.lbeldi.example`,
   `SITE_URL=https://lbeldi.example` (for the sitemap that search engines read), and `API_URL`
   if the website reaches the API on a private address.
5. **HTTPS.** Put both containers behind a reverse proxy or load balancer that terminates TLS
   (Caddy, nginx, Traefik or your platform's). CMI only calls back HTTPS addresses.
6. **Payments.** Follow [payments](./payments.md) to get CMI credentials and test them on CMI's
   test platform before switching `CMI_GATEWAY_URL` to production.
7. **Email.** Use an SMTP provider and set up SPF and DKIM for the `MAIL_FROM` domain so order
   emails are not marked as spam.
8. **Backups.** Back up the database and the photos volume together.

## Example: one server with Docker Compose

A minimal production compose file, assuming a reverse proxy in front that sends
`lbeldi.example` to port 3000 and `api.lbeldi.example` to port 4000:

```yaml
services:
  migrate:
    image: ghcr.io/usmhic/lbeldi-migrate:0.2
    environment:
      DATABASE_URL: ${DATABASE_URL}
      SEED_DEMO_DATA: 'false'
  api:
    image: ghcr.io/usmhic/lbeldi-api:0.2
    env_file: api.env # the API environment from the checklist above
    ports: ['127.0.0.1:4000:4000']
    volumes: ['uploads:/data/uploads']
    restart: unless-stopped
    depends_on:
      migrate:
        condition: service_completed_successfully
  web:
    image: ghcr.io/usmhic/lbeldi-web:0.2
    environment:
      PUBLIC_API_URL: https://api.lbeldi.example
      SITE_URL: https://lbeldi.example
      API_URL: http://api:4000
    ports: ['127.0.0.1:3000:3000']
    restart: unless-stopped
volumes:
  uploads:
```

The examples use `0.2`. Use the release you deploy, the same one for all three images.

## Mobile app

Set `EXPO_PUBLIC_API_URL` to the public API address, then build with
[EAS Build](https://docs.expo.dev/build/introduction/) (`eas build --platform all`) and submit
with EAS Submit. The bundle identifier and package name are `ma.lbeldi.app` in
`apps/mobile/app.json`; change them to your own before publishing to the stores.

## Upgrading

1. Read the [changelog](../CHANGELOG.md) for new settings and migrations.
2. Back up the database.
3. Run the migrations of the new version.
4. Replace the API and website containers.
