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

No version has been released yet. Until the first one, use `main` on a test server and
`sha-<commit>` on a real one: it never moves. Each run of the **Docker images** workflow on GitHub
lists the tags it published.

GitHub keeps new images private. To let any server download them, the owner of the repository opens
each image under **Packages** and sets **Package settings → Change visibility → Public**. Otherwise,
run `docker login ghcr.io` on the server first.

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
   docker run --rm -e DATABASE_URL=… -e SEED_DEMO_DATA=false ghcr.io/usmhic/lbeldi-migrate:1.2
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
   (Caddy, nginx, Traefik or your platform's), such as the one in [`deploy/`](../deploy). The mobile
   app refuses an API without it, and CMI only calls back HTTPS addresses.
6. **Payments.** Follow [payments](./payments.md) to get CMI credentials and test them on CMI's
   test platform before switching `CMI_GATEWAY_URL` to production.
7. **Email.** Use an SMTP provider and set up SPF and DKIM for the `MAIL_FROM` domain so order
   emails are not marked as spam.
8. **Backups.** Back up the database and the photos volume together.

## Example: one server with Docker Compose

[`deploy/`](../deploy) has the website and the API behind [Caddy](https://caddyserver.com), which gets
the HTTPS certificates and renews them by itself. Only Caddy is reachable from the internet.

1. Point two DNS names at the server, one for the website and one for the API, and open ports 80
   and 443.
2. Write `deploy/.env`, with the tag of the images you deploy (`main` until there is a release):

   ```sh
   LBELDI_VERSION=main
   WEB_HOST=lbeldi.example
   API_HOST=api.lbeldi.example
   ```

3. Write `deploy/api.env` with the API environment from the checklist above. The addresses,
   `CORS_ORIGINS` and `TRUST_PROXY` are already set from the host names.
4. Start it: `docker compose --project-directory deploy up -d`

`https://api.lbeldi.example/health` answers from a phone's browser when it works.

### The first admin

Create an account on the website, then give it the panel from the server:

```bash
docker compose exec api node dist/make-admin.js you@example.com
```

It opens `/admin` with the same password. From there, admins add and remove others under **People**.
[Running the marketplace](administration.md) explains each page.

## Mobile app

Set `EXPO_PUBLIC_API_URL` to the public API address, which must start with `https://`: passwords and
orders travel to it, so an app built for buyers closes at once with any other. Then build with
[EAS Build](https://docs.expo.dev/build/introduction/) (`eas build --platform all`) and submit
with EAS Submit. The bundle identifier and package name are `ma.lbeldi.app` in
`apps/mobile/app.json`; change them to your own before publishing to the stores.

## Upgrading

1. Read the [changelog](../CHANGELOG.md) for new settings and migrations.
2. Back up the database.
3. Run the migrations of the new version.
4. Replace the API and website containers.
5. Check `/health` on the API, and open the website.

With [`deploy/`](../deploy), steps 3 and 4 are: change `LBELDI_VERSION` in `deploy/.env` (or keep
`main`), then

```sh
docker compose --project-directory deploy pull
docker compose --project-directory deploy up -d
```

If something is wrong, put the previous tag back and run the same two commands. When the new version
changed the database, restore the backup too: migrations only go forward.

## What a push to `main` publishes

| What               | Workflow            | When                                                                    |
| ------------------ | ------------------- | ----------------------------------------------------------------------- |
| Project website    | `pages.yml`         | the documentation or `docs/site` changed                                |
| Docker images      | `docker.yml`        | every push; a version tag `vX.Y.Z` publishes a release's images         |
| Mobile app, tested | `mobile-native.yml` | the app changed: built and walked through on both systems, not released |

Each can also be started by hand: **Actions**, the workflow, **Run workflow**. Nothing updates a
server by itself: that is the step above, when you choose.
