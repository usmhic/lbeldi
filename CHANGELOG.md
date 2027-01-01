# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- A full admin panel on the website: figures and a sales chart, what is waiting, cooperatives to verify,
  every order and product, accounts to suspend, restore or make admins, and a log of what admins did.
  Suspending an account, or changing its role, counts at once. `make-admin` creates the first admin.
  [A guide](docs/administration.md) says what each decision does.
- The cooperative dashboard has its own pages in a sidebar, opens on the orders to prepare and the
  month's figures, and leads a new cooperative through four steps to its first sale.
- `/sell` explains selling on Lbeldi, and lets a buyer open a cooperative with the same account
  (`POST /me/cooperative`).
- The mobile app asks what brings someone here, then opens as a shop or as a cooperative's workplace:
  figures, orders with tracking numbers, products with photos from the phone, profile and story. One
  tap in the account changes between the two.
- The mobile app fits every screen: it turns with the phone, centres its pages and shows more products
  side by side on tablets, and a product's photo beside its text. It has an opening screen, dark and tinted iPhone icons, a themed Android
  icon, and the logo in Latin or Arabic letters. The phone's own alerts and text cursors are madder.
- The mobile app only talks to an API over HTTPS, gives up after 20 seconds without an answer, and
  keeps the sign-in out of backups. `deploy/` runs the website and the API on a server with HTTPS.
- The mobile app fills in the delivery address from the last order.
- On GitHub, a robot buys a product with the real app on an iPhone simulator and an Android emulator
  each time the app changes, and keeps the pictures.
- The mobile app now uses each phone's own components: the system tab bar (Liquid Glass on iOS 26,
  Material on Android), native headers, the native search bar in the shop, a
  SwiftUI or Material settings list with system pickers for language and currency, SF Symbols and
  Material Symbols, haptic feedback and system alerts. On iOS, holding a card previews its page, and
  the page grows out of the card.
- Dark mode in the mobile app, following the phone's setting.
- Orders in the mobile app show how far they have come. Lists that cannot load say so and offer to try
  again.
- A brand identity shared by the website and the mobile app: a woven-lozenge logo in Latin and
  Arabic lettering (`assets/brand/`), madder red with a saffron accent, new typefaces (Bricolage
  Grotesque, Reem Kufi and Noto Sans Arabic), a picture for shared links, and woven rug placeholders
  for shops and products without a photo. See the [brand guide](docs/brand.md).
- A project website (`docs/site/`), published to GitHub Pages by a workflow each time it changes on
  `main`: a business pitch in French, English, Arabic and Spanish with its own titles, layout and
  link previews, then technical pages in English with the architecture, the guides, the API
  reference, how to contribute and how to start with an AI coding assistant.
- The API's OpenAPI description is saved in `docs/openapi.json` with a summary for every endpoint. A
  test keeps it in step with the code, and `pnpm openapi` refreshes it.
- `/sitemap.xml` and `/robots.txt` on the website: every cooperative story and product, with
  links between the four language versions, so search engines in Morocco and abroad show buyers
  the page in their language. Set `SITE_URL` to the public address.
- A dev container for VS Code and GitHub Codespaces, and recommended editor extensions.
- CodeQL code scanning (runs once the repository is public), grouped release notes, a support
  page and a question issue template.
- A documentation index (`docs/README.md`), more screenshots in the README, a tech stack table,
  and configuration, roadmap and security sections.
- S3-compatible photo storage (`STORAGE_DRIVER=s3` and `S3_*` settings) for AWS S3, Cloudflare R2,
  SeaweedFS and others, so several API containers can share photos and a CDN can serve them. The
  local folder stays the default. `docker compose --profile storage` runs SeaweedFS to try it.
- [Scaling and hosting](docs/scaling.md): three stages from one server to many, where to host
  each part, rough costs, and which extra services (queue, cache, search…) are worth adding when.
- A hands-on [tutorial](docs/tutorial/README.md) for newcomers.
- `AGENTS.md` (with `CLAUDE.md` and Copilot instructions pointing to it) for AI coding assistants,
  and a "Using AI tools" section in the contributing guide.
- A test that every product category and region has a name in all four languages.
- MIT license, contributing guide, code of conduct, security policy, issue and pull request templates.
- ESLint and Prettier for the whole monorepo (`pnpm lint`, `pnpm format`, `pnpm check`).
- CI runs lint, format check, typecheck, tests, builds and a mobile bundle on every pull request and
  on pushes to `main`. Dependabot keeps dependencies and actions up to date.
- Photo uploads: cooperatives add a logo, a cover, chapter photos and up to ten photos per product
  from their dashboard. The API re-encodes every upload to WebP, caps it at 2000 px and strips
  location and camera data (`POST /uploads`, stored under `UPLOAD_DIR`).
- Email notifications in the recipient's language: order confirmed and shipped for buyers, new paid
  order for cooperatives, verification decisions for cooperatives. Emails are logged by default and
  sent over SMTP with `MAIL_TRANSPORT=smtp` and `SMTP_URL`.
- `GET /health` reports API and database status for load balancers and container health checks.
- Rate limiting (`RATE_LIMIT` per minute per address, stricter `AUTH_RATE_LIMIT` on sign-in and
  registration), security headers and a 1 MB JSON body limit.
- Users and checkouts remember their language (`locale`), sent by the website and the app.
- The mobile app shows cooperative photos with a swipeable product gallery, and has an app icon.
- The website has a favicon and Apple touch icon, and shows a cooperative's logo on its page.
- Docker images for the API and the website, and a `docker compose up --build` stack with the
  database, migrations and demo data, the API, the website and Mailpit for emails. Version tags
  publish the images to GitHub Container Registry.
- `examples/api-client`: a TypeScript script that walks through the API. CI runs it against the
  Docker stack.
- `pnpm db:seed -- --if-empty` loads demo data only into an empty database.
- Browser tests with Playwright (`pnpm e2e`) for browsing, buying, the cooperative dashboard and
  admin review, at desktop and phone sizes. CI runs them against the Docker stack and keeps
  screenshots.
- Guides in `docs/`: development, architecture, configuration, deployment and payments.
- The website ships its own fonts (Inter, Fraunces, Noto Sans Arabic and Noto Naskh Arabic), so
  it looks the same on every system and makes no third-party font requests.
- Product page thumbnails switch the main photo. The home page shows cooperatives' own photos.

### Changed

- In the mobile app, the price and "Add to cart" (or the total and "Pay") stay at the bottom of the
  screen, the country is filled in from the phone, the keyboard's "next" key moves between fields,
  and switching to or from Arabic turns the layout around straight away.
- Lbeldi is now licensed under the AGPL-3.0-or-later instead of MIT, with a paid commercial licence for
  those who need to keep their changes private. Copies already obtained under MIT stay under MIT. See
  [LICENSING.md](LICENSING.md). Contributors accept a short [agreement](CLA.md).
- The website's footer links to the source code.
- Every page of the website was reviewed on phones, tablets and wide screens, in French and Arabic:
  fuller buttons and a shorter footer on phones, a header that fits tablets, search fields that say
  what they search, and buttons and fields that are easier to tap.
- Pages that need an account say so under their title and bring people back after they sign in.
- `main` is the only long-lived branch: pull requests go to `main` from short-lived branches.
- Cart lines keep their controls on one row on phones. Cooperative contact details are links.
- The demo accounts' password now comes from `SEED_DEMO_PASSWORD`, or is generated and printed by the
  seed. The seed refuses to run with `NODE_ENV=production`.
- The local PostgreSQL started by `pnpm db:up` no longer uses a password and only listens on
  `127.0.0.1`. The default `DATABASE_URL` is now `postgresql://lbeldi@localhost:5432/lbeldi`.
  If you already have a database volume from an earlier version, keep the password in your
  `DATABASE_URL` (`postgresql://lbeldi:lbeldi@…`) or recreate the volume with `docker compose down -v`.
- The cooperative dashboard is split into smaller components, its tabs work with the keyboard and
  screen readers, and its forms report errors.
- Moving an order to a new status is now safe against two people updating it at once.
- The website reads the API address for browsers (`PUBLIC_API_URL`) when it starts instead of at
  build time, so one image works at any address. `NEXT_PUBLIC_API_URL` still works.
- Docker images have clear names and tags: `ghcr.io/usmhic/lbeldi-{api,migrate,web}`, tagged
  `1.2.3`, `1.2` and `latest` from version tags (amd64 and arm64), and `main` and `sha-<commit>`
  from `main` (amd64 only, so it builds quickly). Images carry standard OCI labels, and
  `docker compose` builds them as `lbeldi-*:local`.
- Every `.env.example` is minimal: only what you are likely to set. Every other variable has a
  default and is listed in `docs/configuration.md`. The API client example reads `examples/api-client/.env`.
- GitHub Actions updated: `actions/checkout` v7, `pnpm/action-setup` v6 and the Docker actions
  (`setup-buildx` v4, `login` v4, `build-push` v7).

### Fixed

- In Arabic, the tabs of the iPhone app run right to left, like the rest of the page, and the arrows
  of rows point left.
- Mobile app: languages and currencies are one tap away on Android, and the account page wears the app's colours.
- Mobile app: opening it without signal no longer signs people out.
- Mobile app: the field being filled in and the main button stay above the keyboard on Android, a tap on a
  field's label puts the cursor in it, and postal codes accept letters.
- Page numbers, filters and text that the database cannot hold return a clear 400 error instead of
  a server error, and the OpenAPI description covers the error every endpoint can return.
- Product search ignores capital letters.
- Unknown addresses and pages that fail to load show a page in the visitor's language, with a way
  back, instead of the framework's own.
- A network problem no longer signs people out of the website.
- Error messages on the website and in the app are in the visitor's language instead of the API's
  English, and say what to do. Ordering a product that is no longer sold answers 409, like one that
  is out of stock, instead of 400.
- Sold-out products say so in the shop, not only on their own page.
- The admin and dashboard pages no longer link to the public page of a cooperative that is not
  verified, which does not exist yet.
- Uploading a damaged image returns a clear 400 error instead of a server error.
- The language and currency pickers in the header no longer repeat element ids.
- The API client example falls back to `SEED_DEMO_PASSWORD` when `LBELDI_PASSWORD` is empty.

### Security

- Updated two packages with known vulnerabilities, `effect` and `mysql2`, pulled in by Prisma.

## [0.1.0] - 2026-12-17

### Added

- First version: NestJS API, Next.js website and Expo mobile app with cooperative story pages,
  admin verification, cart, checkout, orders, four languages with right-to-left Arabic, multi-currency
  display and CMI card payments in test mode.
