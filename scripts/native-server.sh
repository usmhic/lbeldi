#!/usr/bin/env bash
# For .github/workflows/mobile-native.yml: a server with the demo data, for the simulators.
set -euo pipefail
cd "$(dirname "$0")/.."
SEED_DEMO_PASSWORD=$(openssl rand -hex 12)
JWT_SECRET=$(openssl rand -hex 32)
echo "::add-mask::$SEED_DEMO_PASSWORD"
echo "SEED_DEMO_PASSWORD=$SEED_DEMO_PASSWORD" >> "$GITHUB_ENV"
export SEED_DEMO_PASSWORD JWT_SECRET PAYMENT_PROVIDER=mock
pnpm --filter @lbeldi/shared build > /dev/null
pnpm --filter @lbeldi/api build > /dev/null
pnpm --filter @lbeldi/api db:deploy > /dev/null
pnpm --filter @lbeldi/api db:seed > /dev/null
nohup pnpm --filter @lbeldi/api start > "$RUNNER_TEMP/api.log" 2>&1 &
for _ in $(seq 40); do
  # The first real answer is the slowest: better now than in the app.
  curl --silent --fail http://localhost:4000/health && {
    curl --silent --output /dev/null http://localhost:4000/products
    exit 0
  }
  sleep 1
done
cat "$RUNNER_TEMP/api.log"
exit 1
