import { expect, test } from '@playwright/test';
import { API_URL, PASSWORD, accounts, capture, newAccount, photo, signIn } from './support';

test('a cooperative adds a product with a photo', async ({ page }) => {
  await signIn(page, accounts.cooperative, '/dashboard');
  await expect(page.getByRole('heading', { level: 1, name: 'Overview' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Orders to prepare' })).toBeVisible();
  await capture(page, 'dashboard');

  const sections = page.getByRole('navigation', { name: 'Sections' });
  await sections.getByRole('link', { name: 'Products' }).click();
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

  await signIn(page, accounts.cooperative, '/dashboard/orders');
  const order = page.getByRole('listitem').filter({ hasText: orders[0].reference });
  await order.getByRole('button', { name: 'Mark as Being prepared' }).click();
  await expect(order.getByRole('button', { name: 'Mark as Shipped' })).toBeVisible();
  await capture(page, 'dashboard-orders');
});

test('a new cooperative signs up and is led through its first steps', async ({ page }) => {
  await page.goto('/en/sell');
  await capture(page, 'sell');
  await page.getByRole('link', { name: 'Open my cooperative' }).click();
  await expect(page.getByRole('radio', { name: /A cooperative/ })).toBeChecked();
  const id = `${Date.now()}`;
  await page.getByLabel('Your name').fill('Test Owner');
  await page.getByLabel('Cooperative name').fill(`Test Cooperative ${id}`);
  await page.getByLabel('Region').selectOption({ label: 'Souss-Massa' });
  await page.getByLabel('Email').fill(`coop-${id}@e2e.test`);
  await page.getByLabel('Password').fill(`e2e-${id}`);
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { name: 'Get your shop ready' })).toBeVisible();
  await expect(page.getByText('0 of 4 done')).toBeVisible();
  await capture(page, 'dashboard-start');
  await page.getByRole('link', { name: /Complete your profile/ }).click();
  await page.getByLabel('City').fill('Tiznit');
  await page.getByLabel('Phone').fill('0600000000');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Saved')).toBeVisible();

  const sections = page.getByRole('navigation', { name: 'Sections' });
  await sections.getByRole('link', { name: 'Overview' }).click();
  await expect(page.getByText('1 of 4 done')).toBeVisible();
  await page.getByRole('link', { name: /Add a product with a photo/ }).click();
  await expect(page.getByRole('heading', { name: 'New product' })).toBeVisible();
});

test('a buyer opens a cooperative with the same account', async ({ page, request }) => {
  const { email, password } = await newAccount(request);
  await signIn(page, email, '/sell', password);
  await page.getByLabel('Cooperative name').fill(`Second Start ${Date.now()}`);
  await page.getByRole('button', { name: 'Open my cooperative' }).click();
  await expect(page.getByRole('heading', { name: 'Get your shop ready' })).toBeVisible();
});
