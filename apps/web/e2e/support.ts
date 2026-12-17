import { type Page, expect, test } from '@playwright/test';

export const PASSWORD = process.env.E2E_PASSWORD ?? process.env.SEED_DEMO_PASSWORD ?? '';

export const accounts = {
  admin: 'admin@lbeldi.test',
  buyer: 'buyer@lbeldi.test',
  cooperative: 'tamount@lbeldi.test',
} as const;

/** Signs in through the English form, then waits for `next` (a path without the language). */
export async function signIn(page: Page, email: string, next: string) {
  test.skip(!PASSWORD, 'Set E2E_PASSWORD to the demo password.');
  await page.goto(`/en/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL((url) => url.pathname === `/en${next === '/' ? '' : next}`);
}

/** Saves a screenshot for the docs when SCREENSHOTS=1, named after the browser project. */
export async function capture(page: Page, name: string) {
  if (!process.env.SCREENSHOTS) return;
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: `screenshots/${test.info().project.name}-${name}.png`,
    fullPage: false,
  });
}

/** The header is collapsed into a menu on small screens. */
export function isMobile(page: Page) {
  return (page.viewportSize()?.width ?? 1280) < 768;
}
