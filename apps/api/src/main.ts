import 'reflect-metadata';
import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './bootstrap.js';
import { loadConfig } from './config.js';

async function main() {
  // rawBody lets payment providers verify webhook signatures.
  const app = await NestFactory.create(AppModule, { rawBody: true });
  configureApp(app);
  const { port } = loadConfig();
  await app.listen(port);
  console.log(`Lbeldi API on http://localhost:${port} (docs at /docs)`);
}

void main();
