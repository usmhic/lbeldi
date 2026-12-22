# Scaling and hosting

This guide describes how to run Lbeldi in production, from a first launch on one server to a
setup that handles heavy traffic, and which extra services are worth adding at each step. For how
the code is organised, see [architecture](./architecture.md); for the settings, see
[configuration](./configuration.md).

Lbeldi is a **modular monolith**: one API, one website, one database. That is deliberate. A
marketplace of cooperatives needs reliability and low running costs more than it needs many
moving parts, and every part below can be scaled on its own when the numbers ask for it.

## What holds state

Scaling is mostly about knowing which parts can be copied freely and which can't.

| Part            | State                                                          | Scales by                              |
| --------------- | -------------------------------------------------------------- | -------------------------------------- |
| Website         | None. Each request renders from the API.                       | More containers behind a load balancer |
| API             | None, once photos are in object storage (`STORAGE_DRIVER=s3`). | More containers behind a load balancer |
| PostgreSQL      | All business data: users, cooperatives, products, orders       | A bigger instance, then read replicas  |
| Photos          | Uploaded images, written once and never changed                | Object storage and a CDN               |
| Email, payments | Held by the providers (SMTP service, CMI)                      | The provider                           |
| Mobile app      | On each phone; it only talks to the API                        | Nothing to do                          |

Sign-in uses signed tokens (JWT), so any API container can serve any request as long as they all
share the same `JWT_SECRET`. Rate limits are counted per container (see Stage 3).

## Stage 1: one server

The cheapest way to go live, and enough for a launch: thousands of visitors a day, as long as the
server has a few CPU cores for rendering pages and processing photos.

```mermaid
flowchart LR
  user[Browsers and phones] --> cdn[CDN and DNS<br/>TLS, caching]
  cdn --> proxy
  subgraph vm[One virtual machine, Docker Compose]
    proxy[Reverse proxy<br/>Caddy or Traefik] --> web[lbeldi-web]
    proxy --> api[lbeldi-api]
    api --> db[(PostgreSQL)]
    api --> vol[(Photos volume)]
    migrate[lbeldi-migrate<br/>runs on each release] --> db
  end
  api --> smtp[Email provider]
  api <--> cmi[CMI payments]
  backup[Nightly pg_dump] -.-> store[(Off-site backup<br/>object storage)]
  db -.-> backup
```

- Run the published images (`ghcr.io/usmhic/lbeldi-*`) with a production compose file, as shown
  in [deployment](./deployment.md). The root `docker-compose.yml` is a local demo, not this.
- A reverse proxy terminates TLS (or the CDN does) and routes `api.` and `www.` to the two
  containers. Set `TRUST_PROXY=1` so rate limits see real addresses.
- Back up the database every night to storage outside the server, and test a restore.

## Stage 2: managed services and several containers

When one server is no longer enough, or when downtime during a deploy starts to matter, move
state to managed services and run two or more copies of each app.

```mermaid
flowchart LR
  user[Browsers and phones] --> cdn[CDN<br/>pages, photos, TLS]
  cdn --> lb[Load balancer]
  lb --> web1[lbeldi-web] & web2[lbeldi-web]
  lb --> api1[lbeldi-api] & api2[lbeldi-api]
  api1 & api2 --> pool[Connection pooler]
  pool --> db[(Managed PostgreSQL<br/>backups, point-in-time restore)]
  api1 & api2 --> s3[(Object storage<br/>photos)]
  cdn --> s3
  api1 & api2 --> smtp[Email provider]
  api1 & api2 <--> cmi[CMI payments]
  deploy[Release: lbeldi-migrate job] --> db
```

What changes:

1. **Photos go to object storage.** Set `STORAGE_DRIVER=s3` and the `S3_*` settings, and point
   `S3_PUBLIC_URL` at a CDN in front of the bucket. This is what lets a second API container
   run: with the local driver, a photo uploaded to one container would be missing on the other.
   Photo names are random and never reused, so they are cached for a year.
2. **The database becomes managed**, in the same region as the containers, with automatic
   backups and point-in-time restore. Use the provider's connection pooler so the total number
   of connections stays under the database's limit as containers are added.
3. **Two or more containers of each app** behind the platform's load balancer, using the
   `/health` endpoint (API) and `/` (website) for health checks. Releases roll one container at a
   time, after the `lbeldi-migrate` image has applied migrations.
4. **A CDN caches photos and static files** (`/_next/static/…` never changes for a given build).

Nothing in the code has to change for this stage. Switch photos to S3 before you add the second
API container. Photos uploaded earlier keep their `/uploads/<name>` address, which the API keeps
serving from `UPLOAD_DIR`; copy those files into the bucket under the same names and route
`/uploads/*` to it, or keep that folder mounted on every API container.

## Stage 3: when traffic demands it

Add these one at a time, when the trigger in the table below shows up in your numbers, not
before. Each one adds a service to run, watch and pay for.

```mermaid
flowchart LR
  api[lbeldi-api × N] --> redis[(Redis<br/>shared rate limits, cache)]
  api --> queue[[Job queue<br/>emails, photo processing]]
  queue --> worker[Worker containers]
  api --> search[(Search engine<br/>catalog in four languages)]
  api --> replica[(Read replica)]
  api & worker -.-> otel[Traces, metrics, errors]
```

## Supporting services considered

| Service                                 | Status        | Why                                                                                                                                                                                                                                                                                                                             |
| --------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Object storage (S3, R2, SeaweedFS)      | **Added**     | Local photo storage was the one thing stopping a second API container. `STORAGE_DRIVER=s3` works with any S3-compatible service; `docker compose --profile storage` runs SeaweedFS locally to try it.                                                                                                                           |
| CDN                                     | Configuration | No code needed: put the website and the photo bucket behind a CDN and set `S3_PUBLIC_URL` to its address.                                                                                                                                                                                                                       |
| Job queue (RabbitMQ, pg-boss, BullMQ)   | Later         | Emails already go out after the order is saved and never slow down the request. Add a queue when emails get lost during deploys or photo processing makes uploads slow. Start with a PostgreSQL-backed queue such as pg-boss (no new server). RabbitMQ is worth it only when several separate services consume the same events. |
| Redis                                   | Later         | Each API container counts rate limits on its own, so with N containers the real limit is N times the setting. That is fine at Stage 2. Add Redis for shared rate limits, or to cache catalog responses when database load from browsing becomes the bottleneck.                                                                 |
| Search engine (Meilisearch, OpenSearch) | Later         | PostgreSQL search is enough for hundreds of cooperatives. Add one for typo-tolerant search across four languages, Arabic included, once the catalog reaches tens of thousands of products.                                                                                                                                      |
| Observability (OpenTelemetry, Sentry)   | Later         | `/health`, container health checks and logs cover a launch. Add error reporting as soon as real buyers use the site, and tracing when there are several containers to follow a request across.                                                                                                                                  |
| Read replicas                           | Later         | When catalog reads, not writes, keep the database busy.                                                                                                                                                                                                                                                                         |
| Kubernetes, microservices               | Not needed    | Two apps and a database fit a container platform. The API's modules (orders, payments, catalog…) have clear boundaries if one ever needs to become a separate service.                                                                                                                                                          |

## Where each part is hosted

Choose a region in western Europe (for example Paris, Madrid or Frankfurt): close to Morocco and to
buyers in Europe. Keep the containers, the database and the bucket in the same region.

| Part              | Kind of host                                   | Examples                                                       | Why                                                                            |
| ----------------- | ---------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Website and API   | Container platform, or one VM at Stage 1       | Fly.io, Render, Railway, Scaleway, a VM at Hetzner or OVHcloud | Runs the published images as they are, with health checks and rolling releases |
| PostgreSQL        | Managed PostgreSQL 16+                         | Neon, Supabase, Scaleway, AWS RDS, OVHcloud                    | Backups, point-in-time restore and upgrades without your attention             |
| Photos            | S3-compatible object storage                   | Cloudflare R2, Scaleway Object Storage, AWS S3                 | Shared by all API containers; R2 charges nothing for downloads                 |
| CDN, DNS and TLS  | CDN in front of the site and the bucket        | Cloudflare, Bunny, AWS CloudFront                              | Fast pages and photos from anywhere, and protection from abuse                 |
| Email             | Transactional email over SMTP                  | Postmark, Brevo, Amazon SES                                    | Good delivery for order emails; set `SMTP_URL`                                 |
| Card payments     | CMI                                            | CMI                                                            | Moroccan cards in MAD; see [payments](./payments.md)                           |
| Docker images     | GitHub Container Registry                      | GHCR                                                           | Published by the Docker images workflow                                        |
| Mobile app builds | Expo Application Services, then the app stores | EAS Build and Submit                                           | Native builds without your own Mac or Android build machines                   |
| CI                | GitHub Actions                                 | GitHub Actions                                                 | Already set up                                                                 |

Lbeldi stores personal data: names, addresses, emails and orders. Moroccan law 09-08 (supervised by
the CNDP) applies to processing in Morocco, and the GDPR applies to buyers in the EU. Check what
they require for your setup, including where data is hosted, with someone qualified. This guide is
not legal advice.

## Rough monthly costs

These are orders of magnitude to plan with, not quotes. Prices change, so check each provider's
current pricing.

| Stage               | What you run                                                                | Rough monthly cost |
| ------------------- | --------------------------------------------------------------------------- | ------------------ |
| 1. One server       | One VM (4 vCPU, 8 GB), CDN free plan, email and storage free tiers          | tens of euros      |
| 2. Managed services | 2+ containers per app, managed PostgreSQL, object storage, paid email plan  | low hundreds       |
| 3. High traffic     | Stage 2 plus Redis, a queue, search and observability, sized to the traffic | hundreds and up    |

The Apple and Google developer accounts for the mobile app have their own yearly or one-off fees.

## Release checklist for several containers

- The same `JWT_SECRET` on every API container, and a long random one.
- `STORAGE_DRIVER=s3` before the second API container starts.
- `TRUST_PROXY` set to the number of proxies in front of the API.
- Migrations applied once per release by the `lbeldi-migrate` image, before new API containers start.
  Migrations must keep working with the previous API version while the release rolls out.
- `WEB_URL` and `API_PUBLIC_URL` set to the public addresses, and `CORS_ORIGINS` to the website's.
- Health checks on `/health` (API) and `/` (website).
