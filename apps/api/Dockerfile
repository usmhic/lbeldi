# syntax=docker/dockerfile:1
# Lbeldi API. Build from the repository root:
#   docker build -f apps/api/Dockerfile -t lbeldi-api:local .
#   docker build -f apps/api/Dockerfile --target migrate -t lbeldi-migrate:local .
# Targets: `runtime` (default, the API server) and `migrate` (database migrations and demo data).
# Released images: ghcr.io/usmhic/lbeldi-api and ghcr.io/usmhic/lbeldi-migrate.

ARG NODE_VERSION=22

FROM node:${NODE_VERSION}-alpine AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH CI=true
RUN corepack enable
WORKDIR /repo

# Install dependencies and build the API and the shared package.
FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc tsconfig.base.json ./
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter "@lbeldi/api..."
COPY packages/shared packages/shared
COPY apps/api apps/api
RUN pnpm --filter @lbeldi/shared build && pnpm --filter @lbeldi/api build
# A self-contained copy of the API (its package.json "files") with production dependencies only.
# Optional peer dependencies such as the Prisma CLI and TypeScript are left out.
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm --filter @lbeldi/api deploy --prod --legacy --config.auto-install-peers=false /out
# The migration runner: Prisma CLI, migrations, the generated client and the seed.
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm --filter @lbeldi/api deploy --legacy /migrate \
 && cp -r apps/api/prisma apps/api/prisma.config.ts /migrate/ \
 && mkdir -p /migrate/src && cp -r apps/api/src/generated /migrate/src/generated

# Runs pending migrations, then loads demo data into an empty database.
FROM node:${NODE_VERSION}-alpine AS migrate
LABEL org.opencontainers.image.title="lbeldi-migrate" \
      org.opencontainers.image.description="Lbeldi database migrations and demo data" \
      org.opencontainers.image.source="https://github.com/usmhic/lbeldi" \
      org.opencontainers.image.licenses="AGPL-3.0-or-later"
ENV PATH=/app/node_modules/.bin:$PATH SEED_DEMO_DATA=true
WORKDIR /app
COPY --from=build /migrate ./
USER node
CMD ["sh", "-c", "prisma migrate deploy && if [ \"$SEED_DEMO_DATA\" = true ]; then tsx prisma/seed.ts --if-empty; fi"]

FROM node:${NODE_VERSION}-alpine AS runtime
LABEL org.opencontainers.image.title="lbeldi-api" \
      org.opencontainers.image.description="Lbeldi API server (NestJS)" \
      org.opencontainers.image.source="https://github.com/usmhic/lbeldi" \
      org.opencontainers.image.licenses="AGPL-3.0-or-later"
ENV NODE_ENV=production PORT=4000 UPLOAD_DIR=/data/uploads
WORKDIR /app
COPY --from=build --chown=node:node /out ./
RUN mkdir -p /data/uploads && chown node:node /data/uploads
USER node
EXPOSE 4000
VOLUME ["/data/uploads"]
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||4000)+'/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
CMD ["node", "dist/main.js"]
