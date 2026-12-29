/** The admin panel's API, against a real PostgreSQL database (DATABASE_URL). */
import type { INestApplication } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import type request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { PrismaService } from '../src/prisma/prisma.service.js';
import { cleanUp, createTestApp } from './helpers.js';

const run = `a${Date.now().toString(36)}`;
const password = 'password123';
const mail = (name: string) => `${name}-${run}@test.local`;
const address = { fullName: 'Sarah Test', line1: '12 Rue des Tests', city: 'Lyon', country: 'FR' };

describe.skipIf(!process.env.DATABASE_URL)('admin panel', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let http: ReturnType<typeof request>;
  const tokens: Record<string, string> = {};
  const ids: Record<string, string> = {};

  const as = (who: string) => {
    const authorize = <T extends { set(name: string, value: string): T }>(req: T) =>
      req.set('Authorization', `Bearer ${tokens[who]}`);
    return {
      get: (path: string) => authorize(http.get(path)),
      post: (path: string, body: object = {}) => authorize(http.post(path)).send(body),
      patch: (path: string, body: object) => authorize(http.patch(path)).send(body),
    };
  };
  const signIn = (name: string) => http.post('/auth/login').send({ email: mail(name), password });
  const activity = async () =>
    (await as('admin').get('/admin/activity')).body.items as { action: string; label: string }[];

  beforeAll(async () => {
    ({ app, prisma, http } = await createTestApp());
    const passwordHash = await bcrypt.hash(password, 4);
    await prisma.user.create({
      data: { email: mail('admin'), name: 'Admin', role: 'ADMIN', passwordHash },
    });
    tokens.admin = (await signIn('admin')).body.token;
    for (const [name, extra] of [
      ['buyer', {}],
      [
        'coop',
        { accountType: 'cooperative', cooperativeName: `Admin Test ${run}`, region: 'oriental' },
      ],
    ] as const) {
      const { body } = await http
        .post('/auth/register')
        .send({ email: mail(name), password, name, ...extra });
      tokens[name] = body.token;
      ids[name] = body.user.id;
      ids.cooperative = body.user.cooperativeId ?? '';
    }
    await as('admin').post(`/admin/cooperatives/${ids.cooperative}/review`, {
      decision: 'VERIFIED',
    });
    const product = await as('coop').post('/me/products', {
      title: { fr: `Miel ${run}` },
      category: 'honey',
      priceMad: 10000,
      stock: 5,
      status: 'ACTIVE',
    });
    ids.product = product.body.id;
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.auditEntry.deleteMany({ where: { actorEmail: mail('admin') } });
      await cleanUp(prisma, run);
    }
    await app?.close();
  });

  it('is only for admins', async () => {
    for (const path of ['overview', 'users', 'products', 'orders', 'activity', 'cooperatives']) {
      expect((await http.get(`/admin/${path}`)).status, path).toBe(401);
      expect((await as('buyer').get(`/admin/${path}`)).status, path).toBe(403);
      expect((await as('coop').get(`/admin/${path}`)).status, path).toBe(403);
      expect((await as('admin').get(`/admin/${path}`)).status, path).toBe(200);
    }
  });

  it('counts the last 30 days, every day included', async () => {
    const checkout = await as('buyer').post('/checkout', {
      items: [{ productId: ids.product, quantity: 2 }],
      shippingAddress: address,
    });
    const paid = await as('buyer').post(`/checkout/${checkout.body.checkoutId}/confirm`);
    ids.order = paid.body.orders[0].id;

    const { body } = await as('admin').get('/admin/overview');
    expect(body.days).toHaveLength(30);
    expect(body.days.at(-1).salesMad).toBeGreaterThanOrEqual(20000);
    expect(body.sales.salesMad).toBeGreaterThanOrEqual(20000);
    const sum = body.days.reduce((n: number, d: { orders: number }) => n + d.orders, 0);
    expect(sum).toBe(body.sales.orders);
    expect(body.topCooperatives.length).toBeGreaterThan(0);
  });

  it('finds accounts, and says what they own and bought', async () => {
    const { body } = await as('admin').get(`/admin/users?q=${run}`);
    expect(body.total).toBe(3);
    const found = Object.fromEntries(body.items.map((u: { email: string }) => [u.email, u]));
    expect(found[mail('buyer')].orderCount).toBe(1);
    expect(found[mail('coop')].cooperative.name).toBe(`Admin Test ${run}`);
    expect(JSON.stringify(body)).not.toContain('passwordHash');
    expect((await as('admin').get(`/admin/users?q=${run}&role=BUYER`)).body.total).toBe(1);
  });

  it('keeps a suspended account out at once, and lets it back in', async () => {
    const path = `/admin/users/${ids.buyer}`;
    expect((await as('admin').patch(path, { suspended: true, note: 'Test' })).status).toBe(200);
    expect((await as('buyer').get('/orders')).status).toBe(401);
    expect((await signIn('buyer')).status).toBe(403);
    expect((await as('admin').get(`/admin/users?q=${run}&suspended=true`)).body.total).toBe(1);

    await as('admin').patch(path, { suspended: false });
    expect((await as('buyer').get('/orders')).status).toBe(200);
    expect((await activity()).slice(0, 2)).toMatchObject([
      { action: 'USER_RESTORED', label: mail('buyer') },
      { action: 'USER_SUSPENDED', label: mail('buyer') },
    ]);
  });

  it('gives and takes admin rights at once, but never your own', async () => {
    const path = `/admin/users/${ids.coop}`;
    await as('admin').patch(path, { admin: true });
    expect((await as('coop').get('/admin/overview')).status).toBe(200);
    const back = await as('admin').patch(path, { admin: false });
    expect(back.body.role).toBe('COOP_OWNER');
    expect((await as('coop').get('/admin/overview')).status).toBe(403);

    const me = (await as('admin').get('/auth/me')).body.id;
    expect((await as('admin').patch(`/admin/users/${me}`, { admin: false })).status).toBe(400);
    expect((await as('admin').patch(path, {})).status).toBe(400);
    expect((await as('admin').patch('/admin/users/nobody', { admin: true })).status).toBe(404);
  });

  it('lets a buyer open a cooperative with the same account', async () => {
    const name = 'late';
    const { body } = await http.post('/auth/register').send({ email: mail(name), password, name });
    tokens[name] = body.token;
    const opened = await as(name).post('/me/cooperative', {
      name: `Late Test ${run}`,
      region: 'fes-meknes',
    });
    expect(opened.status, JSON.stringify(opened.body)).toBe(201);
    expect(opened.body.status).toBe('PENDING');
    expect((await as(name).get('/auth/me')).body.role).toBe('COOP_OWNER');
    // Only one per account.
    const again = await as(name).post('/me/cooperative', { name: 'Second', region: 'oriental' });
    expect(again.status).toBe(403);
  });

  it('hides a product from the shop, whatever the cooperative does', async () => {
    const reason = 'The photo is not theirs';
    const path = `/admin/products/${ids.product}`;
    await as('admin').patch(path, { hidden: true, reason });
    await as('coop').patch(`/me/products/${ids.product}`, { status: 'ACTIVE' });

    expect((await http.get(`/products/${ids.product}`)).status).toBe(404);
    expect((await http.get(`/products?q=${run}`)).body.total).toBe(0);
    const checkout = await as('buyer').post('/checkout', {
      items: [{ productId: ids.product, quantity: 1 }],
      shippingAddress: address,
    });
    expect(checkout.status).toBe(409);
    const [mine] = (await as('coop').get('/me/products')).body;
    expect(mine).toMatchObject({ hidden: true, hiddenReason: reason });
    expect((await as('admin').get(`/admin/products?hidden=true&q=${run}`)).body.total).toBe(1);

    await as('admin').patch(path, { hidden: false });
    expect((await http.get(`/products/${ids.product}`)).status).toBe(200);
  });

  it('finds an order and moves it with the same rules as its cooperative', async () => {
    const found = await as('admin').get(`/admin/orders?q=${mail('buyer')}`);
    expect(found.body.items[0]).toMatchObject({ id: ids.order, buyer: { email: mail('buyer') } });

    // Paid today, so it is not late yet.
    const late = await as('admin').get(`/admin/orders?late=true&q=${mail('buyer')}`);
    expect(late.body.total).toBe(0);
    const paidLastWeek = { createdAt: new Date(Date.now() - 7 * 86_400_000) };
    await prisma.order.update({ where: { id: ids.order }, data: paidLastWeek });
    const waiting = await as('admin').get(`/admin/orders?late=true&q=${mail('buyer')}`);
    expect(waiting.body.items.map((order: { id: string }) => order.id)).toEqual([ids.order]);

    const path = `/admin/orders/${ids.order}`;
    expect((await as('admin').patch(path, { status: 'DELIVERED' })).status).toBe(400);
    const cancelled = await as('admin').patch(path, { status: 'CANCELLED' });
    expect(cancelled.body.status).toBe('CANCELLED');
    // Cancelling gives the stock back.
    expect((await prisma.product.findUniqueOrThrow({ where: { id: ids.product } })).stock).toBe(5);
    expect((await activity())[0]).toMatchObject({ action: 'ORDER_MOVED', note: 'CANCELLED' });
  });
});
