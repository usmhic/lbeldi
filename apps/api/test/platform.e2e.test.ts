/**
 * Uploads, health and rate limits, against a real PostgreSQL database (DATABASE_URL).
 */
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { INestApplication } from '@nestjs/common';
import sharp from 'sharp';
import type request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { openApiDocument } from '../src/bootstrap.js';
import type { PrismaService } from '../src/prisma/prisma.service.js';
import { cleanUp, createTestApp } from './helpers.js';

const run = `p${Date.now().toString(36)}`;

describe.skipIf(!process.env.DATABASE_URL)('platform', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let http: ReturnType<typeof request>;
  let uploadDir = '';
  let coopToken = '';
  let buyerToken = '';

  beforeAll(async () => {
    uploadDir = await mkdtemp(join(tmpdir(), 'lbeldi-uploads-'));
    process.env.UPLOAD_DIR = uploadDir;
    process.env.UPLOAD_MAX_MB = '1';
    ({ app, prisma, http } = await createTestApp());

    coopToken = (
      await http.post('/auth/register').send({
        email: `coop-${run}@test.local`,
        password: 'password123',
        name: 'Owner',
        accountType: 'cooperative',
        cooperativeName: `Upload Test ${run}`,
        region: 'oriental',
        locale: 'ar',
      })
    ).body.token;
    buyerToken = (
      await http
        .post('/auth/register')
        .send({ email: `buyer-${run}@test.local`, password: 'password123', name: 'Buyer' })
    ).body.token;
  });

  afterAll(async () => {
    if (prisma) await cleanUp(prisma, run);
    await app?.close();
    delete process.env.UPLOAD_DIR;
    delete process.env.UPLOAD_MAX_MB;
    delete process.env.AUTH_RATE_LIMIT;
    if (uploadDir) await rm(uploadDir, { recursive: true, force: true });
  });

  // The documentation site is built from this file. `pnpm openapi` refreshes it.
  it('keeps docs/openapi.json in step with the code', async () => {
    const file = new URL('../../../docs/openapi.json', import.meta.url);
    const document = JSON.parse(JSON.stringify(openApiDocument(app)));
    if (process.env.UPDATE_OPENAPI) {
      await writeFile(file, `${JSON.stringify(document, null, 2)}\n`);
    }
    expect(JSON.parse(await readFile(file, 'utf8'))).toEqual(document);
    const operations = Object.values<object>(document.paths).flatMap((path) => Object.values(path));
    expect(operations.filter((operation) => !operation.summary)).toEqual([]);
  });

  it('reports health with the database state', async () => {
    const res = await http.get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ ok: true, database: 'up' });
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('stores the language chosen at registration', async () => {
    const user = await prisma.user.findUniqueOrThrow({
      where: { email: `coop-${run}@test.local` },
    });
    expect(user.locale).toBe('ar');
  });

  it('re-encodes uploaded photos as WebP without their metadata', async () => {
    const photo = await sharp({
      create: { width: 3000, height: 1500, channels: 3, background: '#b4532a' },
    })
      .jpeg()
      .withExif({ IFD0: { Copyright: 'secret-camera-owner' } })
      .toBuffer();
    expect((await sharp(photo).metadata()).exif).toBeDefined();

    const res = await http
      .post('/uploads')
      .set('Authorization', `Bearer ${coopToken}`)
      .attach('file', photo, { filename: 'photo.jpg', contentType: 'image/jpeg' });
    expect(res.status, JSON.stringify(res.body)).toBe(201);
    expect(res.body).toMatchObject({ width: 2000, height: 1000 });
    expect(res.body.url).toMatch(/\/uploads\/[0-9a-f-]{36}\.webp$/);

    const file = await http.get(new URL(res.body.url).pathname);
    expect(file.status).toBe(200);
    expect(file.headers['content-type']).toBe('image/webp');
    expect(file.headers['cache-control']).toContain('immutable');
    const stored = await sharp(file.body as Buffer).metadata();
    expect(stored.format).toBe('webp');
    expect(stored.exif).toBeUndefined();
  });

  it('refuses files that are not images, too large, or from buyers', async () => {
    const text = await http
      .post('/uploads')
      .set('Authorization', `Bearer ${coopToken}`)
      .attach('file', Buffer.from('<svg onload="alert(1)"/>'), 'evil.svg');
    expect(text.status).toBe(400);

    // A valid PNG header with damaged pixel data.
    const damaged = await sharp({
      create: { width: 8, height: 8, channels: 3, background: '#b4532a' },
    })
      .png()
      .toBuffer();
    damaged.fill(0, damaged.length - 30, damaged.length - 12);
    const broken = await http
      .post('/uploads')
      .set('Authorization', `Bearer ${coopToken}`)
      .attach('file', damaged, { filename: 'broken.png', contentType: 'image/png' });
    expect(broken.status, JSON.stringify(broken.body)).toBe(400);

    const big = await http
      .post('/uploads')
      .set('Authorization', `Bearer ${coopToken}`)
      .attach('file', Buffer.alloc(1024 * 1024 + 10), 'big.jpg');
    expect(big.status).toBe(413);

    const missing = await http.post('/uploads').set('Authorization', `Bearer ${coopToken}`);
    expect(missing.status).toBe(400);

    const buyer = await http
      .post('/uploads')
      .set('Authorization', `Bearer ${buyerToken}`)
      .attach('file', Buffer.from('x'), 'x.jpg');
    expect(buyer.status).toBe(403);
  });

  it('answers 400, never 500, to query values it cannot use', async () => {
    for (const path of [
      '/products?page=abc',
      '/products?page=0',
      '/products?page=99999999999999999999',
      '/products?q=a&q=b',
      '/products?q=%00',
      '/products?category=a&category=b',
      '/cooperatives?page=1.5',
      '/cooperatives?region=a&region=b',
    ]) {
      const res = await http.get(path);
      expect(res.status, path).toBe(400);
      expect(res.body, path).toMatchObject({ statusCode: 400, message: 'Validation failed' });
    }
    const orders = await http
      .get('/me/orders?status=NOPE')
      .set('Authorization', `Bearer ${coopToken}`);
    expect(orders.status).toBe(400);
    const nul = await http
      .patch('/me/cooperative')
      .set('Authorization', `Bearer ${coopToken}`)
      .send({ name: 'Bad\u0000name' });
    expect(nul.status).toBe(400);
    expect((await http.get('/products?q=&page=2')).status).toBe(200);
  });

  it('limits repeated sign-in attempts', async () => {
    process.env.AUTH_RATE_LIMIT = '3';
    const attempt = () =>
      http.post('/auth/login').send({ email: `nobody-${run}@test.local`, password: 'wrong' });
    const statuses = [];
    for (let i = 0; i < 4; i++) statuses.push((await attempt()).status);
    expect(statuses).toEqual([401, 401, 401, 429]);
  });
});
