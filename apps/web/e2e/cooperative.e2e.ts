import { expect, test } from '@playwright/test';
import { API_URL, PASSWORD, accounts, capture, photo, signIn } from './support';

test('a cooperative adds a product with a photo', async ({ page }) => {
  await signIn(page, accounts.cooperative, '/dashboard');
  await expect(page.getByRole('tab', { name: 'Profile' })).toHaveAttribute('aria-selected', 'true');
  await capture(page, 'dashboard');

  await page.getByRole('tab', { name: 'Products' }).click();
  await page.getByRole('button', { name: 'New product' }).click();
  await expect(page.getByRole('heading', { name: 'New product' })).toBeVisible();

  const title = `Test soap ${Date.now()}`;
  await page.getByRole('textbox', { name: 'Title (English)' }).fill(title);
  await page
    .getByRole('textbox', { name: 'Description (English)' })
    .fill('Made in a browser test.');
  await page.getByLabel('Price (MAD)').fill('45');
  await page.getByLabel('Stock').fill('3');

  const image = await photo(page);
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Add photos' }).click();
  await (await chooser).setFiles({ name: 'soap.jpg', mimeType: 'image/jpeg', buffer: image });
  await expect(page.getByText('Main photo')).toBeVisible();
  await capture(page, 'product-editor');

  await page.getByRole('button', { name: 'Save' }).click();
  const row = page.getByRole('listitem').filter({ hasText: title });
  await expect(row).toBeVisible();
  // The photo went through the upload pipeline and is served as WebP.
  await expect(row.locator('img')).toHaveAttribute('src', /\/uploads\/.+\.webp$/);
});

test('a cooperative sees a new paid order', async ({ page, request }) => {
  test.skip(!PASSWORD, 'Set E2E_PASSWORD to the demo password.');
  // The buyer pays for one of this cooperative's products through the API (mock payments).
  const login = await request.post(`${API_URL}/auth/login`, {
    data: { email: accounts.buyer, password: PASSWORD },
  });
  expect(login.status(), await login.text()).toBe(200);
  const { token } = (await login.json()) as { token: string };
  const products = await request.get(`${API_URL}/products?cooperative=tamount-argan`);
  const { items } = (await products.json()) as { items: { id: string; stock: number }[] };
  const product = items.find((p) => p.stock > 0);
  expect(product, 'a Tamount product in stock').toBeTruthy();
  const auth = { authorization: `Bearer ${token}` };
  const checkout = await request.post(`${API_URL}/checkout`, {
    headers: auth,
    data: {
      items: [{ productId: product!.id, quantity: 1 }],
      shippingAddress: {
        fullName: 'Sarah Buyer',
        line1: '12 Rue des Tests',
        city: 'Lyon',
        country: 'FR',
      },
      displayCurrency: 'EUR',
      locale: 'fr',
    },
  });
  expect(checkout.status(), await checkout.text()).toBe(201);
  const { checkoutId } = (await checkout.json()) as { checkoutId: string };
  const paid = await request.post(`${API_URL}/checkout/${checkoutId}/confirm`, { headers: auth });
  const { orders } = (await paid.json()) as { orders: { reference: string; status: string }[] };
  expect(orders[0]?.status).toBe('PAID');

  await signIn(page, accounts.cooperative, '/dashboard');
  await page.getByRole('tab', { name: 'Orders' }).click();
  await expect(page.getByRole('heading', { name: orders[0].reference })).toBeVisible();
  await capture(page, 'dashboard-orders');
});
