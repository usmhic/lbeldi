# Security policy

## Supported versions

Lbeldi is young. Security fixes go to the latest release on `main` only.

## Reporting a vulnerability

Please **do not open a public issue** for security problems.

Report them privately with GitHub's [private vulnerability reporting](https://github.com/usmhic/lbeldi/security/advisories/new)
("Security" tab → "Report a vulnerability"). Include what you found, how to reproduce it, and the
impact you expect. We aim to answer within a week and to agree on a disclosure date with you.

Areas we care most about: authentication and roles, payment callbacks (signature checks, amounts,
idempotency), file uploads, and anything that exposes a buyer's or cooperative's personal data.

## Secrets and test data

- The repository contains **no real credentials**. Every value in `.env.example` files and in CI is
  a local placeholder.
- The demo accounts created by `pnpm db:seed` are fictional and their password is set by
  `SEED_DEMO_PASSWORD` (or generated). Never run the seed against a production database; it
  refuses to run with `NODE_ENV=production`.
- Payment gateway keys (for example CMI's store key) must only ever live in your deployment's
  environment or secret manager.

## Hardening notes for deployers

See [docs/deployment.md](docs/deployment.md) for the production checklist (JWT secret, CORS,
HTTPS, rate limits, database backups and payment configuration).
