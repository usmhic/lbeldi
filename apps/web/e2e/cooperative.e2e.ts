import { expect, test } from '@playwright/test';
import { accounts, capture, signIn } from './support';

// A tiny valid PNG, so the test does not depend on files on disk.
const PHOTO = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGO8duAOAwMDEwMDAwMDAwAkBgMB9Gpa0QAAAABJRU5ErkJggg==',
  'base64',
);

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

  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Add photos' }).click();
  await (await chooser).setFiles({ name: 'soap.png', mimeType: 'image/png', buffer: PHOTO });
  await expect(page.getByText('Main photo')).toBeVisible();
  await capture(page, 'product-editor');

  await page.getByRole('button', { name: 'Save' }).click();
  const row = page.getByRole('listitem').filter({ hasText: title });
  await expect(row).toBeVisible();
  // The photo went through the upload pipeline and is served as WebP.
  await expect(row.locator('img')).toHaveAttribute('src', /\/uploads\/.+\.webp$/);
});

test('a cooperative sees its orders', async ({ page }) => {
  await signIn(page, accounts.cooperative, '/dashboard');
  await page.getByRole('tab', { name: 'Orders' }).click();
  await expect(page.getByRole('tabpanel')).toBeVisible();
  await capture(page, 'dashboard-orders');
});
