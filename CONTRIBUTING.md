# Contributing to Lbeldi

Thanks for helping. Lbeldi is a pnpm + Turborepo monorepo with a NestJS API, a Next.js website and
an Expo mobile app that share one TypeScript package. This page tells you how to set it up, how we
work, and what a good pull request looks like.

## Set up

You need Node 22 (see `.nvmrc`), pnpm 10 (`corepack enable` installs the right one) and Docker.

```bash
pnpm install
pnpm db:up                                   # PostgreSQL in Docker
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
pnpm --filter @lbeldi/shared build
pnpm db:migrate && pnpm db:seed              # the seed prints the demo password
pnpm dev                                     # API on :4000, web on :3000
```

Prefer not to install anything? Open the repository in its dev container (VS Code or GitHub
Codespaces) and the tools are ready. The full guide, including the mobile app, is in
[docs/development.md](docs/development.md). New
here? The [tutorial](docs/tutorial/README.md) walks you through the code in about an hour.

## Branches

- `main` is the only long-lived branch, and it always passes CI. **Open pull requests against
  `main`.**
- Work on a short-lived branch from `main`, named after the kind of change: `feat/…`, `fix/…`,
  `docs/…`, `refactor/…`, `test/…`, `ci/…`, `chore/…`. It is deleted once the pull request is
  merged.
- Releases are version tags (`v0.2.0`, …) on `main`, with the changes listed in `CHANGELOG.md`.

## Commits

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(api): let cooperatives upload product photos
fix(web): keep the cart after signing in
docs: explain CMI test credentials
```

Scopes we use: `api`, `web`, `mobile`, `shared`, `docker`, `ci`, `deps`, `examples`.

## Before you open a pull request

```bash
pnpm check          # lint, format check, typecheck and tests (API tests need the database)
pnpm build
```

`pnpm format` and `pnpm lint:fix` fix most style problems for you.

A good pull request:

- does one thing, and says what changed and why (the template asks for a before/after);
- adds or updates tests for behaviour changes (API: `apps/api/test`, shared logic: `*.test.ts` next to the code);
- updates translations in **all four languages** (`packages/shared/src/messages/{en,fr,es,ar}.ts`)
  when it adds interface text, and checks Arabic (right-to-left) layouts;
- updates docs and `CHANGELOG.md` (under "Unreleased") for anything users or deployers notice;
- adds a Prisma migration (`pnpm --filter @lbeldi/api exec prisma migrate dev --name what-changed`)
  for schema changes, and never edits a migration that is already on `main`;
- includes screenshots for UI changes, on a phone width and a desktop width.

## Using AI tools

AI coding assistants are welcome. [AGENTS.md](AGENTS.md) gives them (and you) the commands,
conventions and checks for this repository; `CLAUDE.md` and `.github/copilot-instructions.md`
point to it.

- You are responsible for what you submit: read it, run it and test it as if you wrote it.
- Say in the pull request if an AI tool wrote a substantial part of the change.
- Never paste secrets, credentials or other people's personal data into a prompt.

## Code style

- TypeScript strict mode everywhere. Validation lives in zod schemas in `packages/shared` so the API,
  web and mobile apps agree on it.
- Prices are integers in MAD centimes. Never use floats for money.
- Translatable content is stored as `{ en, fr, es, ar }` objects; use `localize()` to read it.
- Prettier formats, ESLint catches mistakes. Don't fight them; change the config in a separate PR if needed.

## Reporting bugs and ideas

Use the issue templates. For security problems, follow [SECURITY.md](SECURITY.md) instead.

## License

Before your first pull request is merged, you accept the short [contributor agreement](CLA.md) by
ticking its box. You keep your copyright; the agreement lets the project be offered under the
[AGPL and a commercial licence](LICENSING.md).
Everyone follows the [code of conduct](CODE_OF_CONDUCT.md).
