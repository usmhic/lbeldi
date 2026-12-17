import { expect, test } from '@playwright/test';
import { accounts, capture, signIn } from './support';

test('a buyer orders a product and finds it in their orders', async ({ page }) => {
  await signIn(page, accounts.buyer, '/shop');

  await page.locator('main a[href^="/en/products/"]').first().click();
  const title = (await page.getByRole('heading', { level: 1 }).textContent())?.trim() ?? '';
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByText('Added to cart')).toBeVisible();

  await page.goto('/en/cart');
  await expect(page.getByRole('heading', { level: 1, name: 'Your cart' })).toBeVisible();
  await expect(page.getByRole('link', { name: title }).first()).toBeVisible();
  await capture(page, 'cart');

  await page.getByRole('link', { name: 'Checkout' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Checkout' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Full name' }).fill('Sarah Buyer');
  await page.getByRole('textbox', { name: 'Address', exact: true }).fill('12 Rue des Tests');
  await page.getByRole('textbox', { name: 'City' }).fill('Lyon');
  await page.getByRole('textbox', { name: 'Country code (e.g. MA, FR, US)' }).fill('FR');
  await capture(page, 'checkout');
  await page.getByRole('button', { name: 'Continue to payment' }).click();

  await page.getByRole('button', { name: 'Pay now (test)' }).click();
  await expect(
    page.getByRole('heading', { name: 'Thank you! Your order is confirmed.' }),
  ).toBeVisible();
  const reference = (
    (await page
      .getByText(/^Order LB-/)
      .first()
      .textContent()) ?? ''
  )
    .replace('Order ', '')
    .trim();

  await page.goto('/en/orders');
  await expect(page.getByText(reference)).toBeVisible();
  await capture(page, 'orders');
});
