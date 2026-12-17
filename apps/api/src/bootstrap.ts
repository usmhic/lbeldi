import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { loadConfig } from './config.js';

/** Shared by main.ts and the end-to-end tests so both run the same app. */
export function configureApp(app: INestApplication): void {
  const config = loadConfig();
  app.enableCors({ origin: config.corsOrigins });
  app.enableShutdownHooks();

  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('Lbeldi API')
      .setDescription('Marketplace and storytelling platform for Moroccan cooperatives')
      .setVersion('0.1.0')
      .addBearerAuth()
      .build(),
  );
  SwaggerModule.setup('docs', app, document);
}
