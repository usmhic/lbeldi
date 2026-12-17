/**
 * End-to-end flow against a real PostgreSQL database (DATABASE_URL).
 * Run `pnpm db:migrate` first. Each run uses fresh, uniquely named accounts.
 */
import type { INestApplication } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import type request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { MailService } from '../src/mail/mail.service.js';
import type { PrismaService } from '../src/prisma/prisma.service.js';
import { cleanUp, createTestApp } from './helpers.js';

const run = Date.now().toString(36);
const address = { fullName: 'Sarah Test', line1: '12 Rue des Tests', city: 'Lyon', country: 'FR' };

describe.skipIf(!process.env.DATABASE_URL)('marketplace flow', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let http: ReturnType<typeof request>;
  let buyerToken = '';
  let coopToken = '';
  let adminToken = '';
  let coopId = '';
  let coopSlug = '';
  let productId = '';
  const sentTo = (email: string) => app.get(MailService).sent.filter((m) => m.to === email);

  beforeAll(async () => {
    ({ app, prisma, http } = await createTestApp());

    await prisma.user.create({
      data: {
        email: `admin-${run}@test.local`,
        name: 'Admin',
        role: 'ADMIN',
        passwordHash: await bcrypt.hash('password123', 4),
      },
    });
    adminToken = (
      await http
        .post('/auth/login')
        .send({ email: `admin-${run}@test.local`, password: 'password123' })
    ).body.token;
  });

  afterAll(async () => {
    // Remove everything this run created so the dev database keeps only seed data.
    if (prisma) await cleanUp(prisma, run);
    await app?.close();
  });

  it('registers a buyer and a cooperative', async () => {
    const buyer = await http
      .post('/auth/register')
      .send({ email: `buyer-${run}@test.local`, password: 'password123', name: 'Buyer' });
    expect(buyer.status).toBe(201);
    expect(buyer.body.user.role).toBe('BUYER');
    buyerToken = buyer.body.token;

    const coop = await http.post('/auth/register').send({
      email: `coop-${run}@test.local`,
      password: 'password123',
      name: 'Owner',
      accountType: 'cooperative',
      cooperativeName: `Coopérative Test ${run}`,
      region: 'souss-massa',
    });
    expect(coop.status).toBe(201);
    expect(coop.body.user.role).toBe('COOP_OWNER');
    coopToken = coop.body.token;
    coopId = coop.body.user.cooperativeId;

    const mine = await http.get('/me/cooperative').set('Authorization', `Bearer ${coopToken}`);
    expect(mine.body.status).toBe('PENDING');
    coopSlug = mine.body.slug;
  });

  it('rejects bad input and enforces roles', async () => {
    expect(
      (await http.post('/auth/register').send({ email: 'not-an-email', password: 'x' })).status,
    ).toBe(400);
    expect((await http.get('/orders')).status).toBe(401);
    expect(
      (await http.get('/me/products').set('Authorization', `Bearer ${buyerToken}`)).status,
    ).toBe(403);
    expect(
      (await http.get('/admin/cooperatives').set('Authorization', `Bearer ${coopToken}`)).status,
    ).toBe(403);
  });

  it('lets the cooperative tell its story and list a product before verification', async () => {
    const story = await http
      .patch('/me/cooperative')
      .set('Authorization', `Bearer ${coopToken}`)
      .send({
        tagline: { en: 'Test tagline', ar: 'شعار' },
        storySections: [{ title: { en: 'Chapter one' }, body: { en: 'We began…' } }],
      });
    expect(story.status).toBe(200);
    expect(story.body.storySections).toHaveLength(1);

    const product = await http
      .post('/me/products')
      .set('Authorization', `Bearer ${coopToken}`)
      .send({
        title: { en: 'Test honey' },
        category: 'honey',
        priceMad: 10000,
        stock: 5,
        status: 'ACTIVE',
      });
    expect(product.status).toBe(201);
    productId = product.body.id;
  });

  it('hides unverified cooperatives from the public but lets the owner preview', async () => {
    expect((await http.get(`/cooperatives/${coopSlug}`)).status).toBe(404);
    expect(
      (await http.get(`/cooperatives/${coopSlug}`).set('Authorization', `Bearer ${coopToken}`))
        .status,
    ).toBe(200);
    const list = await http.get(`/products?cooperative=${coopSlug}`);
    expect(list.body.total).toBe(0);
  });

  it('lets an admin verify the cooperative', async () => {
    const res = await http
      .post(`/admin/cooperatives/${coopId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ decision: 'VERIFIED' });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('VERIFIED');
    expect(res.body.verifiedAt).toBeTruthy();

    const page = await http.get(`/cooperatives/${coopSlug}`);
    expect(page.status).toBe(200);
    await vi.waitFor(() =>
      expect(sentTo(`coop-${run}@test.local`).map((m) => m.subject)).toContain(
        'Votre coopérative est vérifiée sur Lbeldi',
      ),
    );
    expect(page.body.products.map((p: { id: string }) => p.id)).toContain(productId);
  });

  it('takes a buyer from checkout to a shipped order', async () => {
    const checkout = await http
      .post('/checkout')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        items: [{ productId, quantity: 2 }],
        shippingAddress: address,
        displayCurrency: 'EUR',
        locale: 'en',
      });
    expect(checkout.status).toBe(201);
    expect(checkout.body.totalMad).toBe(20000);
    expect(checkout.body.payment.type).toBe('confirm');
    expect((await prisma.product.findUniqueOrThrow({ where: { id: productId } })).stock).toBe(3);

    const confirm = await http
      .post(`/checkout/${checkout.body.checkoutId}/confirm`)
      .set('Authorization', `Bearer ${buyerToken}`);
    expect(confirm.body.status).toBe('SUCCEEDED');
    expect(confirm.body.orders[0].status).toBe('PAID');
    const orderId = confirm.body.orders[0].id;

    const coopOrders = await http.get('/me/orders').set('Authorization', `Bearer ${coopToken}`);
    expect(coopOrders.body.map((o: { id: string }) => o.id)).toContain(orderId);

    const bad = await http
      .patch(`/me/orders/${orderId}`)
      .set('Authorization', `Bearer ${coopToken}`)
      .send({ status: 'DELIVERED' });
    expect(bad.status).toBe(400);

    await http
      .patch(`/me/orders/${orderId}`)
      .set('Authorization', `Bearer ${coopToken}`)
      .send({ status: 'PROCESSING' });
    const shipped = await http
      .patch(`/me/orders/${orderId}`)
      .set('Authorization', `Bearer ${coopToken}`)
      .send({ status: 'SHIPPED', trackingNumber: 'RR123456789MA' });
    expect(shipped.body.status).toBe('SHIPPED');

    await vi.waitFor(() => {
      const buyerMail = sentTo(`buyer-${run}@test.local`);
      expect(buyerMail.map((m) => m.subject)).toEqual([
        `Your Lbeldi order ${shipped.body.reference} is confirmed`,
        `Your order ${shipped.body.reference} is on its way`,
      ]);
      expect(buyerMail[1].text).toContain('RR123456789MA');
      expect(sentTo(`coop-${run}@test.local`).map((m) => m.subject)).toContain(
        `Nouvelle commande payée ${shipped.body.reference}`,
      );
    });

    const mine = await http.get('/orders').set('Authorization', `Bearer ${buyerToken}`);
    expect(mine.body[0]).toMatchObject({
      id: orderId,
      status: 'SHIPPED',
      trackingNumber: 'RR123456789MA',
    });
  });

  it('refuses to sell more than the stock', async () => {
    const res = await http
      .post('/checkout')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ items: [{ productId, quantity: 4 }], shippingAddress: address });
    expect(res.status).toBe(409);
  });

  it('releases stock when a payment fails', async () => {
    await http
      .patch(`/me/products/${productId}`)
      .set('Authorization', `Bearer ${coopToken}`)
      .send({ priceMad: 10013 });
    const checkout = await http
      .post('/checkout')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ items: [{ productId, quantity: 1 }], shippingAddress: address });
    expect(checkout.status, JSON.stringify(checkout.body)).toBe(201);
    expect((await prisma.product.findUniqueOrThrow({ where: { id: productId } })).stock).toBe(2);

    const confirm = await http
      .post(`/checkout/${checkout.body.checkoutId}/confirm`)
      .set('Authorization', `Bearer ${buyerToken}`);
    expect(confirm.body.status).toBe('FAILED');
    expect(confirm.body.orders[0].status).toBe('CANCELLED');
    expect((await prisma.product.findUniqueOrThrow({ where: { id: productId } })).stock).toBe(3);
  });
});
