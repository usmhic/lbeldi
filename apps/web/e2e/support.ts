import { type APIRequestContext, type Page, expect, test } from '@playwright/test';

export const PASSWORD = process.env.E2E_PASSWORD ?? process.env.SEED_DEMO_PASSWORD ?? '';

/** The API behind the website under test, for setting up data without clicking through it. */
export const API_URL = (process.env.E2E_API_URL ?? 'http://localhost:4000').replace(/\/+$/, '');

export const accounts = {
  admin: 'admin@lbeldi.test',
  buyer: 'buyer@lbeldi.test',
  cooperative: 'tamount@lbeldi.test',
} as const;

/** Signs in through the English form, then waits for `next` (a path without the language). */
export async function signIn(page: Page, email: string, next: string, password = PASSWORD) {
  test.skip(!password, 'Set E2E_PASSWORD to the demo password.');
  await page.goto(`/en/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL((url) => url.pathname === `/en${next === '/' ? '' : next}`);
}

/** A buyer that only this test knows, so tests that run side by side don't meet. */
export async function newAccount(request: APIRequestContext) {
  const id = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  const account = { email: `buyer-${id}@e2e.test`, password: `e2e-${id}`, name: 'Test Buyer' };
  const response = await request.post(`${API_URL}/auth/register`, { data: account });
  expect(response.status(), await response.text()).toBe(201);
  return account;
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

/** Draws a photo-like JPEG in the browser, so upload tests need no files on disk. */
export async function photo(page: Page): Promise<Buffer> {
  const dataUrl = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 900;
    const ctx = canvas.getContext('2d')!;
    const sky = ctx.createLinearGradient(0, 0, 0, 900);
    sky.addColorStop(0, '#f3e3cf');
    sky.addColorStop(1, '#c98b5e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 900, 900);
    // A bar of soap on a cloth.
    ctx.fillStyle = '#7a8450';
    ctx.fillRect(0, 620, 900, 280);
    ctx.fillStyle = '#efe6d2';
    ctx.beginPath();
    ctx.roundRect(240, 430, 420, 240, 48);
    ctx.fill();
    ctx.strokeStyle = '#b4532a';
    ctx.lineWidth = 10;
    ctx.stroke();
    return canvas.toDataURL('image/jpeg', 0.85);
  });
  return Buffer.from(dataUrl.split(',')[1], 'base64');
}
