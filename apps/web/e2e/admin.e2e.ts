import { expect, test } from '@playwright/test';
import { accounts, capture, signIn } from './support';

test('an admin sees cooperatives waiting for verification', async ({ page }) => {
  await signIn(page, accounts.admin, '/admin');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Cooperative verification' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Verify' }).first()).toBeVisible();
  await capture(page, 'admin');
});
