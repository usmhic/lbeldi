/**
 * A tour of the Lbeldi API from a script, using the shared types from @lbeldi/shared.
 *
 * It reads the public catalog, signs in as the demo buyer, buys one product with the mock
 * payment provider and lists the buyer's orders. Run it against a local stack:
 *
 *   docker compose up --build -d --wait
 *   LBELDI_PASSWORD=<printed by the migrate service> pnpm --filter @lbeldi/example-api-client start
 *
 * Settings can also come from a .env file in this folder (see .env.example).
 *
 * Only point it at a test installation: it places a real (mock-paid) order.
 */
import { existsSync } from 'node:fs';
import {
  type AuthResponse,
  type CheckoutResponse,
  type CooperativeSummaryDto,
  type HealthResponse,
  type OrderDto,
  type Paginated,
  type ProductDto,
  formatMoney,
  localize,
} from '@lbeldi/shared';

// Variables already set in the shell win over the file.
if (existsSync('.env')) process.loadEnvFile('.env');

const API = (process.env.LBELDI_API_URL || 'http://localhost:4000').replace(/\/+$/, '');
const EMAIL = process.env.LBELDI_EMAIL || 'buyer@lbeldi.test';
const PASSWORD = process.env.LBELDI_PASSWORD || process.env.SEED_DEMO_PASSWORD;

class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function call<T>(
  path: string,
  init: { method?: string; body?: unknown; token?: string } = {},
): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    method: init.method ?? 'GET',
    headers: {
      ...(init.body ? { 'content-type': 'application/json' } : {}),
      ...(init.token ? { authorization: `Bearer ${init.token}` } : {}),
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
  });
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      data && typeof data === 'object' && 'message' in data ? String(data.message) : '';
    throw new ApiError(
      response.status,
      `${init.method ?? 'GET'} ${path}: ${response.status} ${message}`,
    );
  }
  return data as T;
}

async function main() {
  if (!PASSWORD) {
    throw new Error(
      'Set LBELDI_PASSWORD to the demo password (the seed prints it, or set SEED_DEMO_PASSWORD).',
    );
  }

  const health = await call<HealthResponse>('/health');
  console.log(`API ${health.version} at ${API}, database ${health.database}`);

  const coops = await call<Paginated<CooperativeSummaryDto>>('/cooperatives');
  console.log(`\n${coops.total} cooperatives:`);
  for (const coop of coops.items) {
    console.log(`  ${coop.name} (${coop.region}, ${coop.status.toLowerCase()})`);
  }

  const products = await call<Paginated<ProductDto>>('/products');
  const product = products.items.find((p) => p.stock > 0);
  if (!product) throw new Error('No product in stock to buy.');
  console.log(
    `\nBuying "${localize(product.title, 'en')}" from ${product.cooperative.name} for ${formatMoney(product.priceMad, 'MAD', 'en')}`,
  );

  const { token, user } = await call<AuthResponse>('/auth/login', {
    method: 'POST',
    body: { email: EMAIL, password: PASSWORD },
  });
  console.log(`Signed in as ${user.name}`);

  const checkout = await call<CheckoutResponse>('/checkout', {
    method: 'POST',
    token,
    body: {
      items: [{ productId: product.id, quantity: 1 }],
      shippingAddress: {
        fullName: user.name,
        line1: '1 Example Street',
        city: 'Casablanca',
        country: 'MA',
      },
      displayCurrency: 'MAD',
      locale: 'en',
    },
  });
  if (checkout.payment.type !== 'confirm') {
    throw new Error(
      `The API uses the "${checkout.provider}" payment provider; this example only works with "mock".`,
    );
  }
  const paid = await call<{ status: string; orders: OrderDto[] }>(
    `/checkout/${checkout.checkoutId}/confirm`,
    { method: 'POST', token },
  );
  console.log(
    `Payment ${paid.status.toLowerCase()}: ${formatMoney(checkout.totalMad, 'MAD', 'en')}`,
  );

  const orders = await call<OrderDto[]>('/orders', { token });
  console.log(`\n${user.name} has ${orders.length} order(s):`);
  for (const order of orders.slice(0, 5)) {
    console.log(
      `  ${order.reference}  ${order.status}  ${formatMoney(order.totalMad, 'MAD', 'en')}`,
    );
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
