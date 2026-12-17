import 'reflect-metadata';
import 'dotenv/config';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/bootstrap.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

/** Boots the real application (same setup as main.ts) against DATABASE_URL. */
export async function createTestApp() {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app: INestApplication = moduleRef.createNestApplication({ rawBody: true });
  configureApp(app);
  await app.init();
  return { app, prisma: app.get(PrismaService), http: request(app.getHttpServer()) };
}

/** Deletes everything created by accounts whose email ends with `-${run}@test.local`. */
export async function cleanUp(prisma: PrismaService, run: string) {
  const users = { email: { endsWith: `-${run}@test.local` } };
  await prisma.order.deleteMany({
    where: { OR: [{ buyer: users }, { cooperative: { owner: users } }] },
  });
  await prisma.checkout.deleteMany({ where: { buyer: users } });
  await prisma.cooperative.deleteMany({ where: { owner: users } });
  await prisma.user.deleteMany({ where: users });
}
