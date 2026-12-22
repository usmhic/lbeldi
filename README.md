# Lbeldi

[![CI](https://github.com/usmhic/lbeldi/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/usmhic/lbeldi/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-b4532a.svg)](LICENSE)

A marketplace for Moroccan cooperatives (تعاونيات / coopératives). Each cooperative gets a page
that tells its story (who they are, where they work, how they make things) and a shop, so buyers
in Morocco and abroad can trust what they buy and order it directly.

Lbeldi has a website, an Android and iOS app, and an API, in English, French, Spanish and Arabic.

| Home                               | A cooperative's story                | On a phone                                                 |
| ---------------------------------- | ------------------------------------ | ---------------------------------------------------------- |
| ![Home page](docs/images/home.png) | ![Story page](docs/images/story.png) | ![Product page on a phone](docs/images/mobile-product.png) |

| Cooperative dashboard                               | Arabic, right to left                        |
| --------------------------------------------------- | -------------------------------------------- |
| ![Adding a product](docs/images/product-editor.png) | ![Arabic home page](docs/images/home-ar.png) |

## Features

- **Stories first.** Cooperatives tell their story in chapters with photos, next to their
  products, region and certifications.
- **Trust.** A cooperative stays hidden until an admin checks its registration and ONSSA or ODCO
  details. Verified cooperatives carry a badge.
- **Buying.** Browse by category or search, keep a cart, check out once and get one order per
  cooperative, with emails when an order is paid and shipped, and an order history.
- **Cooperative dashboard.** Edit the profile and story, upload photos, manage products and stock,
  and move orders from paid to delivered with a tracking number.
- **Four languages.** English, French, Spanish and Arabic, with right-to-left layouts. Content is
  stored per language with fallbacks, and emails go out in the buyer's language.
- **Prices in your currency.** Prices are stored in Moroccan dirham and shown in MAD, EUR, USD or
  GBP. The charge is always in MAD.
- **Payments.** A mock provider for development and a [CMI](docs/payments.md) provider for Moroccan
  cards, behind one interface so other gateways can be added.
- **Ready to grow.** Stateless containers, S3-compatible photo storage and a
  [scaling plan](docs/scaling.md) from one server to many.
- **Accessible.** Labelled fields, keyboard navigation, visible focus, a skip link, large touch
  targets and reduced-motion support, on web and mobile.

## Quick start with Docker

You need Docker with Compose v2.

```bash
git clone https://github.com/usmhic/lbeldi.git
cd lbeldi
SEED_DEMO_PASSWORD=choose-a-password docker compose up --build --wait
```

| Service      | Address                      |
| ------------ | ---------------------------- |
| Website      | <http://localhost:3000>      |
| API and docs | <http://localhost:4000/docs> |
| Emails sent  | <http://localhost:8025>      |

Payments use the mock provider, so no money moves. Stop with `docker compose down`, and add
`--volumes` to delete the data. This setup is for trying Lbeldi; see
[deployment](docs/deployment.md) to run it for real.

### Demo accounts

They share the password you set in `SEED_DEMO_PASSWORD`. Without one, the seed picks a random
password and prints it (`docker compose logs migrate`). The cooperatives are fictional.

| Email                | Role                                                  |
| -------------------- | ----------------------------------------------------- |
| admin@lbeldi.test    | Admin                                                 |
| buyer@lbeldi.test    | Buyer                                                 |
| tamount@lbeldi.test  | Owner of a verified argan cooperative                 |
| azilal@lbeldi.test   | Owner of a verified weaving cooperative               |
| imilchil@lbeldi.test | Owner of a honey cooperative waiting for verification |

## Local development

You need Node 22, pnpm 10 (`corepack enable`) and Docker.

```bash
pnpm install
pnpm db:up
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
pnpm --filter @lbeldi/shared build
pnpm db:migrate && pnpm db:seed
pnpm dev                      # API on :4000, website on :3000
pnpm dev:mobile               # Expo, in another terminal
```

Run `pnpm check` before you push. The [development guide](docs/development.md) covers the mobile
app, emails, tests, migrations and translations.

## Project structure

```
apps/
  api/          NestJS REST API with Prisma and PostgreSQL (Swagger at /docs)
  web/          Next.js website, with Playwright browser tests in e2e/
  mobile/       Expo app for Android and iOS
packages/
  shared/       Types, zod schemas, currency maths and translations used by every app
examples/
  api-client/   A script that buys through the API, run in CI
docs/           Guides, the scaling plan and a hands-on tutorial
```

Each app and package has its own README with its scripts and layout: [API](apps/api),
[website](apps/web), [mobile app](apps/mobile) and [shared code](packages/shared).

## Documentation

- [Tutorial](docs/tutorial/README.md): run it, follow an order through the code, ship a first change
- [Development](docs/development.md): setup, scripts, tests, migrations, translations
- [Architecture](docs/architecture.md): how the parts fit, data model, order lifecycle
- [Scaling and hosting](docs/scaling.md): from one server to many, where to host each part, costs
- [Configuration](docs/configuration.md): every environment variable
- [Deployment](docs/deployment.md): Docker image names and tags, production checklist, mobile builds
- [Payments](docs/payments.md): the mock provider, CMI, and adding a gateway
- [Examples](examples/README.md)
- [Changelog](CHANGELOG.md)

## Not done yet

- Shipping rates and carriers, taxes and refunds
- A live exchange-rate feed (rates come from `EXCHANGE_RATES`)
- Password reset
- Editing the profile and products from the mobile app (owners can update orders there)
- On Android and iOS, switching to or from Arabic needs an app restart for right-to-left to apply

## Contributing

Contributions are welcome, from people and from AI coding assistants (see [AGENTS.md](AGENTS.md)). Read [CONTRIBUTING.md](CONTRIBUTING.md) and the
[code of conduct](CODE_OF_CONDUCT.md), and open pull requests against the `dev` branch. Report
security problems privately as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
