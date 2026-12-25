# syntax=docker/dockerfile:1
# Lbeldi website. Build from the repository root:
#   docker build -f apps/web/Dockerfile -t lbeldi-web:local .
# Released image: ghcr.io/usmhic/lbeldi-web.
# Runtime settings: PUBLIC_API_URL is the API address that visitors' browsers use;
# API_URL is how this server reaches the API (defaults to PUBLIC_API_URL).

ARG NODE_VERSION=22

FROM node:${NODE_VERSION}-alpine AS build
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH CI=true NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
# pnpm's default layout, so only the website's dependencies are installed (the repo is flat for Expo).
ENV npm_config_node_linker=isolated
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc tsconfig.base.json ./
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter "@lbeldi/web..."
COPY packages/shared packages/shared
COPY apps/web apps/web
RUN pnpm --filter @lbeldi/shared build && pnpm --filter @lbeldi/web build

FROM node:${NODE_VERSION}-alpine AS runtime
LABEL org.opencontainers.image.title="lbeldi-web" \
      org.opencontainers.image.description="Lbeldi website (Next.js)" \
      org.opencontainers.image.source="https://github.com/usmhic/lbeldi" \
      org.opencontainers.image.licenses="AGPL-3.0-or-later"
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
WORKDIR /app
COPY --from=build --chown=node:node /repo/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/web/.next/static ./apps/web/.next/static
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/').then(r=>process.exit(r.status<500?0:1),()=>process.exit(1))"]
CMD ["node", "apps/web/server.js"]
