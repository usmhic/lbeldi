import { resolve } from 'node:path';
import type { INestApplication } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { loadConfig } from './config.js';
import { APP_VERSION } from './version.js';

/** Shared by main.ts and the end-to-end tests so both run the same app. */
export function configureApp(nestApp: INestApplication): void {
  const app = nestApp as NestExpressApplication;
  const config = loadConfig();

  if (config.trustProxy !== false) app.set('trust proxy', config.trustProxy);
  app.enableCors({ origin: config.corsOrigins });
  app.enableShutdownHooks();
  // A cooperative's full story in four languages is larger than Express's 100 kB default.
  app.useBodyParser('json', { limit: '1mb' });
  app.use(
    helmet({
      // JSON API: the only HTML pages (Swagger UI and the payment redirect) set their own policy.
      contentSecurityPolicy: false,
      // Lets the web and mobile apps, on other origins, show uploaded images.
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  const serveUploads = express.static(resolve(config.uploadDir), {
    index: false,
    dotfiles: 'deny',
    immutable: true,
    maxAge: '365d',
    fallthrough: false,
  });
  // GET /uploads/<file> serves stored images; POST /uploads goes on to the upload route.
  app.use('/uploads', (req: Request, res: Response, next: NextFunction) =>
    req.method === 'GET' || req.method === 'HEAD' ? serveUploads(req, res, next) : next(),
  );

  SwaggerModule.setup('docs', app, openApiDocument(app));
}

/** The API's description, served at /docs and saved in docs/openapi.json. */
export function openApiDocument(app: INestApplication) {
  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('Lbeldi API')
      .setDescription('Marketplace and storytelling platform for Moroccan cooperatives')
      .setVersion(APP_VERSION)
      .addBearerAuth()
      .build(),
  );
  // Every error has the same shape, so it is described once and referenced everywhere.
  document.components = {
    ...document.components,
    schemas: {
      ...document.components?.schemas,
      Error: {
        type: 'object',
        required: ['statusCode', 'message'],
        properties: {
          statusCode: { type: 'integer', example: 400 },
          message: { type: 'string', example: 'Validation failed' },
          error: { type: 'string', example: 'Bad Request' },
          issues: {
            type: 'array',
            description: 'The fields to correct, when validation failed',
            items: {
              type: 'object',
              required: ['path', 'message'],
              properties: { path: { type: 'string' }, message: { type: 'string' } },
            },
          },
        },
      },
    },
  };
  for (const path of Object.values(document.paths)) {
    for (const method of ['get', 'post', 'put', 'patch', 'delete'] as const) {
      const operation = path[method];
      if (!operation) continue;
      operation.responses.default ??= {
        description: 'An error',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      };
    }
  }
  return document;
}
