// The scenes for screenshots.mjs. Start the app with its demo data first:
//   SEED_DEMO_PASSWORD=... docker compose up --build --wait
// and give the same SEED_DEMO_PASSWORD to `npm run screenshots`.
const base = process.env.APP_URL ?? 'http://localhost:3000';
const api = process.env.API_URL ?? 'http://localhost:4000';
const password = process.env.SEED_DEMO_PASSWORD ?? '';
const buyer = 'buyer@lbeldi.test';
const owner = 'azilal@lbeldi.test';

export default {
  base,
  async ids() {
    const { items } = await (await fetch(`${api}/products`)).json();
    return { product: items.find((p) => p.slug.startsWith('azilal')).id };
  },
  async signIn(page, email) {
    await page.goto('/en/login');
    await page.fill('input[type=email]', email);
    await page.fill('input[type=password]', password);
    await page.press('input[type=password]', 'Enter');
    await page.waitForURL((url) => !url.pathname.endsWith('/login'));
  },
  shots: [
    { name: 'home', device: 'desktop', path: (_, lang) => `/${lang}` },
    { name: 'shop', device: 'desktop', path: (_, lang) => `/${lang}/shop` },
    {
      name: 'dashboard',
      device: 'desktop',
      as: owner,
      path: (_, lang) => `/${lang}/dashboard`,
      before: (page) =>
        page
          .locator('[role=tab]')
          .last()
          .click()
          .then(() => page.waitForTimeout(400)),
    },
    { name: 'phone-home', device: 'phone', path: (_, lang) => `/${lang}` },
    {
      name: 'phone-story',
      device: 'phone',
      path: (_, lang) => `/${lang}/cooperatives/azilal-weavers`,
    },
    {
      name: 'phone-product',
      device: 'phone',
      path: (ids, lang) => `/${lang}/products/${ids.product}`,
    },
    {
      name: 'phone-cart',
      device: 'phone',
      path: (ids, lang) => `/${lang}/products/${ids.product}`,
      before: async (page, lang) => {
        await page.locator('main button.btn').last().click();
        await page.waitForTimeout(300);
        await page.goto(`/${lang}/cart`, { waitUntil: 'networkidle' });
      },
    },
    { name: 'phone-orders', device: 'phone', as: buyer, path: (_, lang) => `/${lang}/orders` },
  ],
};
