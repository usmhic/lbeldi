import { Controller, Get, Inject, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import type { Response } from 'express';
import type { HealthResponse } from '@lbeldi/shared';
import { PrismaService } from '../prisma/prisma.service.js';
import { APP_VERSION } from '../version.js';

@ApiTags('meta')
@Controller('health')
@SkipThrottle()
export class HealthController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  /** Liveness and readiness: 200 when the database answers, 503 otherwise. */
  @Get()
  @ApiOperation({ summary: 'Check that the API and its database answer' })
  async health(@Res({ passthrough: true }) res: Response): Promise<HealthResponse> {
    let database: HealthResponse['database'] = 'up';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      database = 'down';
      res.status(503);
    }
    return { ok: database === 'up', database, version: APP_VERSION };
  }
}
