# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- MIT license, contributing guide, code of conduct, security policy, issue and pull request templates.
- ESLint and Prettier for the whole monorepo (`pnpm lint`, `pnpm format`, `pnpm check`).
- CI runs lint, format check, typecheck, tests, builds and a mobile bundle on every pull request and
  on pushes to `dev` and `main`. Dependabot keeps dependencies and actions up to date.

### Changed

- The demo accounts' password now comes from `SEED_DEMO_PASSWORD`, or is generated and printed by the
  seed. The seed refuses to run with `NODE_ENV=production`.
- The local PostgreSQL started by `pnpm db:up` no longer uses a password and only listens on
  `127.0.0.1`. The default `DATABASE_URL` is now `postgresql://lbeldi@localhost:5432/lbeldi`.
  If you already have a database volume from an earlier version, keep the password in your
  `DATABASE_URL` (`postgresql://lbeldi:lbeldi@…`) or recreate the volume with `docker compose down -v`.

## [0.1.0] - 2026-12-17

### Added

- First version: NestJS API, Next.js website and Expo mobile app with cooperative story pages,
  admin verification, cart, checkout, orders, four languages with right-to-left Arabic, multi-currency
  display and CMI card payments in test mode.
