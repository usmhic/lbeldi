import { Body, Controller, Get, Param, Patch, Post, Query, Inject } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import {
  type OpenCooperativeInput,
  type UpdateCooperativeInput,
  openCooperativeSchema,
  updateCooperativeSchema,
} from '@lbeldi/shared';
import type { AuthUser } from '../auth/auth.types.js';
import { Auth, CurrentUser } from '../auth/decorators.js';
import { QueryPage, QueryText } from '../common/query.js';
import { ApiZodBody, ZodPipe } from '../common/zod.js';
import { CooperativesService } from './cooperatives.service.js';

@ApiTags('cooperatives')
@Controller()
export class CooperativesController {
  constructor(@Inject(CooperativesService) private readonly cooperatives: CooperativesService) {}

  @Get('cooperatives')
  @ApiOperation({ summary: 'List verified cooperatives' })
  @ApiQuery({ name: 'region', required: false })
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  list(
    @Query('region', QueryText) region?: string,
    @Query('q', QueryText) q?: string,
    @Query('page', QueryPage) page?: number,
  ) {
    return this.cooperatives.list({ region, q, page });
  }

  @Get('cooperatives/:slug')
  @ApiOperation({ summary: "Read a cooperative's page and story" })
  get(@Param('slug') slug: string, @CurrentUser() user?: AuthUser) {
    return this.cooperatives.getBySlug(slug, user);
  }

  @Get('me/cooperative')
  @ApiOperation({ summary: "Read the signed-in owner's cooperative" })
  @Auth('COOP_OWNER')
  mine(@CurrentUser() user: AuthUser) {
    return this.cooperatives.getMine(user);
  }

  @Post('me/cooperative')
  @ApiOperation({ summary: 'Open a cooperative with the account of a buyer' })
  @Auth('BUYER')
  @ApiZodBody(openCooperativeSchema)
  open(
    @CurrentUser() user: AuthUser,
    @Body(new ZodPipe(openCooperativeSchema)) body: OpenCooperativeInput,
  ) {
    return this.cooperatives.open(user, body);
  }

  @Patch('me/cooperative')
  @ApiOperation({ summary: "Edit the cooperative's profile and story" })
  @Auth('COOP_OWNER')
  @ApiZodBody(updateCooperativeSchema)
  update(
    @CurrentUser() user: AuthUser,
    @Body(new ZodPipe(updateCooperativeSchema)) body: UpdateCooperativeInput,
  ) {
    return this.cooperatives.updateMine(user, body);
  }
}
