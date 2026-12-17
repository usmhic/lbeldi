import { Body, Controller, Get, Param, Patch, Query, Inject } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { type UpdateCooperativeInput, updateCooperativeSchema } from '@lbeldi/shared';
import type { AuthUser } from '../auth/auth.types.js';
import { Auth, CurrentUser } from '../auth/decorators.js';
import { ApiZodBody, ZodPipe } from '../common/zod.js';
import { CooperativesService } from './cooperatives.service.js';

@ApiTags('cooperatives')
@Controller()
export class CooperativesController {
  constructor(@Inject(CooperativesService) private readonly cooperatives: CooperativesService) {}

  @Get('cooperatives')
  @ApiQuery({ name: 'region', required: false })
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'page', required: false })
  list(@Query('region') region?: string, @Query('q') q?: string, @Query('page') page?: string) {
    return this.cooperatives.list({ region, q, page: page ? Number(page) : undefined });
  }

  @Get('cooperatives/:slug')
  get(@Param('slug') slug: string, @CurrentUser() user?: AuthUser) {
    return this.cooperatives.getBySlug(slug, user);
  }

  @Get('me/cooperative')
  @Auth('COOP_OWNER')
  mine(@CurrentUser() user: AuthUser) {
    return this.cooperatives.getMine(user);
  }

  @Patch('me/cooperative')
  @Auth('COOP_OWNER')
  @ApiZodBody(updateCooperativeSchema)
  update(
    @CurrentUser() user: AuthUser,
    @Body(new ZodPipe(updateCooperativeSchema)) body: UpdateCooperativeInput,
  ) {
    return this.cooperatives.updateMine(user, body);
  }
}
