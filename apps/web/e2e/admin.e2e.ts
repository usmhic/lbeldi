import { expect, test } from '@playwright/test';
import { API_URL, accounts, capture, newAccount, signIn } from './support';

test('an admin sees what is waiting and how the shop is doing', async ({ page }) => {
  await signIn(page, accounts.admin, '/admin');
  await expect(page.getByRole('heading', { level: 1, name: 'Overview' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Sales per day, last 30 days' })).toBeVisible();
  await capture(page, 'admin');

  await page.getByRole('link', { name: /Cooperatives to check/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Cooperatives' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Verify' }).first()).toBeVisible();
  await capture(page, 'admin-cooperatives');
});

test('an admin finds an account, suspends it and lets it back in', async ({ page, request }) => {
  const buyer = await newAccount(request);
  const signInAsBuyer = () =>
    request.post(`${API_URL}/auth/login`, {
      data: { email: buyer.email, password: buyer.password },
    });

  await signIn(page, accounts.admin, '/admin/people');
  await page.getByRole('searchbox', { name: 'Name or email' }).fill(buyer.email);
  const row = page.getByRole('row').filter({ hasText: buyer.email });
  await expect(page.getByText('1 found')).toBeVisible();

  await row.getByRole('button', { name: 'Suspend' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Reason (optional)').fill('Browser test');
  await dialog.getByRole('button', { name: 'Suspend' }).click();
  await expect(row.getByText('Suspended')).toBeVisible();
  expect((await signInAsBuyer()).status()).toBe(403);

  await row.getByRole('button', { name: 'Restore' }).click();
  await dialog.getByRole('button', { name: 'Restore' }).click();
  await expect(row.getByRole('button', { name: 'Suspend' })).toBeVisible();
  expect((await signInAsBuyer()).status()).toBe(200);

  await page.goto('/en/admin/activity');
  await expect(page.getByRole('listitem').filter({ hasText: buyer.email })).toHaveCount(2);
  await capture(page, 'admin-activity');
});

test('an admin finds an order and sees what it holds', async ({ page }) => {
  await signIn(page, accounts.admin, '/admin/orders');
  await page.getByRole('searchbox').fill('LB-DEMO001');
  await expect(page.getByText('1 found')).toBeVisible();
  await page.getByText('LB-DEMO001').click();
  await expect(page.getByText('12 rue des Oliviers')).toBeVisible();
});

test('the admin panel stays closed to everyone else', async ({ page }) => {
  await signIn(page, accounts.buyer, '/admin');
  await expect(page.getByText('This page is for another type of account.')).toBeVisible();
});
