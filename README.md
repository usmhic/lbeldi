<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/logo-dark.svg">
    <img src="assets/brand/logo.svg" alt="Lbeldi" height="64">
  </picture>
</h1>

[![CI](https://github.com/usmhic/lbeldi/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/usmhic/lbeldi/actions/workflows/ci.yml)
[![Docker images](https://github.com/usmhic/lbeldi/actions/workflows/docker.yml/badge.svg?branch=main)](https://github.com/usmhic/lbeldi/actions/workflows/docker.yml)
[![License: AGPL-3.0-or-later](https://img.shields.io/badge/license-AGPL--3.0--or--later-9c1f45.svg)](LICENSE)
[![Node 22](https://img.shields.io/badge/node-22-417e38.svg)](.nvmrc)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-2f6f8f.svg)](CONTRIBUTING.md)

**Marketplace helping Moroccan cooperatives share their stories and sell products.**

**[Visit the project website](https://usmhic.github.io/lbeldi/)** for the pitch in four languages.
Its [technical pages](https://usmhic.github.io/lbeldi/tech/), in English, cover the architecture, every
guide, and [how to start with an AI coding assistant](https://usmhic.github.io/lbeldi/ai/).

Lbeldi is an open-source marketplace for cooperatives (تعاونيات / coopératives) from all twelve
regions of Morocco, from argan oil in Souss-Massa to rugs from the High Atlas and honey from
Drâa-Tafilalet. Each cooperative gets a page that tells its story (who they are, where they work,
how they make things) next to its shop, so buyers in Morocco and around the world can trust what
they buy and order straight from the people who made it.

It has a website, an Android and iOS app, and an API, in English, French, Spanish and Arabic, with
prices shown in four currencies. It is free to use, change and host under the
[AGPL](LICENSE).

| Home                               | A cooperative's story                | On a phone                                                 |
| ---------------------------------- | ------------------------------------ | ---------------------------------------------------------- |
| ![Home page](docs/images/home.png) | ![Story page](docs/images/story.png) | ![Product page on a phone](docs/images/mobile-product.png) |

| A cooperative's dashboard                                    | The admin panel                    | Arabic, right to left                        |
| ------------------------------------------------------------ | ---------------------------------- | -------------------------------------------- |
| ![Orders in the dashboard](docs/images/dashboard-orders.png) | ![Overview](docs/images/admin.png) | ![Arabic home page](docs/images/home-ar.png) |

<details>
<summary>More screenshots</summary>

| Shop                          | Product                                  | Checkout                              |
| ----------------------------- | ---------------------------------------- | ------------------------------------- |
| ![Shop](docs/images/shop.png) | ![Product page](docs/images/product.png) | ![Checkout](docs/images/checkout.png) |

| Buyer's orders                       | Adding a product                                  | Reviewing cooperatives                                       |
| ------------------------------------ | ------------------------------------------------- | ------------------------------------------------------------ |
| ![My orders](docs/images/orders.png) | ![Product editor](docs/images/product-editor.png) | ![Cooperatives to check](docs/images/admin-cooperatives.png) |

| Phone: home                                     | Phone: story                                      | Phone: cart                                     |
| ----------------------------------------------- | ------------------------------------------------- | ----------------------------------------------- |
| ![Home on a phone](docs/images/mobile-home.png) | ![Story on a phone](docs/images/mobile-story.png) | ![Cart on a phone](docs/images/mobile-cart.png) |

The phone screenshots show the website at phone size. The screenshots are taken by the browser
tests; see [development](docs/development.md#browser-tests) to refresh them.

</details>

## Features

- **Stories first.** Cooperatives tell their story in chapters with photos, next to their
  products, region and certifications.
- **Trust.** A cooperative stays hidden until an admin checks its registration and ONSSA or ODCO
  details. Verified cooperatives carry a badge.
- **Buying.** Browse by category or search, keep a cart, check out once and get one order per
  cooperative, with emails when an order is paid and shipped, and an order history.
- **For cooperatives, on the website and the phone.** Four guided steps to a first sale, the month's
  figures, orders from paid to delivered with a tracking number, products with photos and stock, and
  their page and story. A buyer can open a cooperative with the same account.
- **An admin panel, on the website.** Figures and a sales chart, what is waiting, cooperatives to
  verify, every order and product, people to suspend or make admins, and a log of who did what. See
  [running the marketplace](docs/administration.md).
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

## Tech stack

| Part        | Built with                                                                             |
| ----------- | -------------------------------------------------------------------------------------- |
| API         | [NestJS](https://nestjs.com), [Prisma](https://www.prisma.io), PostgreSQL, zod, sharp  |
| Website     | [Next.js](https://nextjs.org), React, [next-intl](https://next-intl.dev), Tailwind CSS |
| Mobile app  | [Expo](https://expo.dev) and React Native, expo-router                                 |
| Shared code | TypeScript and zod, in `packages/shared`                                               |
| Tooling     | pnpm workspaces, Turborepo, ESLint, Prettier, Vitest, Playwright                       |
| Running it  | Docker images on GitHub Container Registry, Docker Compose, GitHub Actions             |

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
| buyer@lbeldi.test    | Buyer; client1 to client5 are others with orders      |
| tamount@lbeldi.test  | Owner of a verified argan cooperative                 |
| azilal@lbeldi.test   | Owner of a verified weaving cooperative               |
| imilchil@lbeldi.test | Owner of a honey cooperative waiting for verification |

On your own server, create an account on the website, then make it the first admin:
`pnpm --filter @lbeldi/api make-admin you@example.com`
([in Docker](docs/deployment.md#the-first-admin)). Admins add others in the panel:
see [running the marketplace](docs/administration.md).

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
.github/        CI, Docker image publishing, issue and pull request templates
AGENTS.md       Commands and conventions for AI coding assistants (and people)
```

Each app and package has its own README with its scripts and layout: [API](apps/api),
[website](apps/web), [mobile app](apps/mobile) and [shared code](packages/shared).

## Configuration

Every setting is an environment variable. Each app has a short `.env.example` to copy, and
[configuration](docs/configuration.md) lists every variable with its default. The ones you will
set first in production are `DATABASE_URL`, `JWT_SECRET`, `WEB_URL`, `API_PUBLIC_URL`,
`PUBLIC_API_URL`, the email settings and, for card payments, the CMI keys.

## Documentation

Everything below is also on the [project website](https://usmhic.github.io/lbeldi/), built from this
repository by [docs/site](docs/site/README.md).

All guides are listed in the [documentation index](docs/README.md). The main ones:

- [Tutorial](docs/tutorial/README.md): run it, follow an order through the code, ship a first change
- [Development](docs/development.md): setup, scripts, tests, migrations, translations
- [Architecture](docs/architecture.md): how the parts fit, data model, order lifecycle
- [Scaling and hosting](docs/scaling.md): from one server to many, where to host each part, costs
- [Configuration](docs/configuration.md): every environment variable
- [Deployment](docs/deployment.md): Docker image names and tags, production checklist, mobile builds
- [Running the marketplace](docs/administration.md): the admin panel, page by page, and what each decision does
- [Payments](docs/payments.md): the mock provider, CMI, and adding a gateway
- [Examples](examples/README.md)
- [Brand](docs/brand.md): logo, colours, type and the woven placeholders
- [Changelog](CHANGELOG.md)

## Roadmap

Lbeldi is built to start in Morocco and grow beyond it: the regions, categories, languages and
display currencies are data in [`packages/shared`](packages/shared), payment gateways sit behind
one interface, and the [scaling plan](docs/scaling.md) goes from one server to many.

Not built yet, roughly in order of priority:

- Shipping rates and carriers, taxes and refunds
- A live exchange-rate feed (rates come from `EXCHANGE_RATES`)
- Password reset
- Editing the chapters of a story from the mobile app (the rest of the workspace is there)
- International shipping rates per destination, and more payment gateways next to CMI for buyers abroad
- Tamazight (ⵜⴰⵎⴰⵣⵉⵖⵜ) as a fifth language, for cooperative owners and buyers
- Cooperatives outside Morocco: a country setting for regions, currency and payment gateway

Ideas and help on any of these are welcome: [open an issue](https://github.com/usmhic/lbeldi/issues/new?template=feature_request.yml).

## Contributing

Contributions are welcome, from people and from AI coding assistants (see [AGENTS.md](AGENTS.md)). Read [CONTRIBUTING.md](CONTRIBUTING.md) and the
[code of conduct](CODE_OF_CONDUCT.md), and open pull requests against `main`. Questions
and ideas are welcome too; see [SUPPORT.md](SUPPORT.md) for where to ask.

## Security

Please report vulnerabilities privately, as described in [SECURITY.md](SECURITY.md), not in a
public issue.

## License

Lbeldi is free software under the [GNU Affero General Public License v3.0 or later](LICENSE), for
businesses too. To keep your changes private or build it into a closed product, you need a
[commercial licence](LICENSING.md).

The demo cooperatives, people and products in the seed data are fictional.
