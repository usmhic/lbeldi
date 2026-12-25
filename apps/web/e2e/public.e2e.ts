import { expect, test } from '@playwright/test';
import { capture } from './support';

test('the home page introduces the cooperatives', async ({ page }) => {
  await page.goto('/en');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Buy directly from the cooperatives of Morocco' }),
  ).toBeVisible();
  // Some links are only shown on wide screens, so look for a visible one.
  await expect(
    page.locator('main a[href^="/en/cooperatives/"]').filter({ visible: true }).first(),
  ).toBeVisible();
  await capture(page, 'home');
});

test('Arabic pages read right to left', async ({ page }) => {
  await page.goto('/ar');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await capture(page, 'home-ar');
});

test('the shop lists products and filters them by category', async ({ page }) => {
  await page.goto('/en/shop');
  await expect(page.getByRole('heading', { level: 1, name: 'Shop' })).toBeVisible();
  await expect(page.locator('main a[href^="/en/products/"]').first()).toBeVisible();
  await capture(page, 'shop');

  await page.goto('/en/shop?category=rugs');
  await expect(page.getByRole('heading', { level: 1, name: 'Rugs' })).toBeVisible();
  await expect(page.locator('main a[href^="/en/products/"]').first()).toBeVisible();
});

test('a cooperative tells its story and lists its products', async ({ page }) => {
  await page.goto('/en/cooperatives');
  const card = page.locator('main a[href^="/en/cooperatives/"]').first();
  const name = (await card.getByRole('heading').textContent())?.trim() ?? '';
  expect(name).not.toBe('');
  await card.click();

  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  await expect(page.getByText('Verified by Lbeldi')).toBeVisible();
  await expect(page.getByRole('heading', { name: `Products from ${name}` })).toBeVisible();
  await capture(page, 'story');
});

test('a product page shows the maker and the price', async ({ page }) => {
  await page.goto('/en/shop');
  await page.locator('main a[href^="/en/products/"]').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add to cart' })).toBeVisible();
  await expect(page.getByRole('main').getByText(/MAD/).first()).toBeVisible();
  await capture(page, 'product');
});

test("an unknown address shows a page in the visitor's language", async ({ page }) => {
  const response = await page.goto('/fr/nope');
  expect(response?.status()).toBe(404);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.getByRole('heading', { level: 1, name: 'Page introuvable' })).toBeVisible();
});

test('a page that needs an account asks to sign in and comes back', async ({ page }) => {
  await page.goto('/en/orders');
  await expect(page.getByRole('heading', { level: 1, name: 'My orders' })).toBeVisible();
  await page.getByRole('main').getByRole('link', { name: 'Sign in' }).click();
  await expect(page).toHaveURL((url) => url.searchParams.get('next') === '/orders');
});

for (const width of [360, 768, 1280]) {
  test(`pages fit a screen ${width} pixels wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      '/en',
      '/fr/shop',
      '/ar/shop',
      '/fr/cooperatives',
      '/en/cart',
      '/ar/register',
    ]) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
}
