import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Inject } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import {
  type ProductInput,
  type UpdateProductInput,
  productInputSchema,
  updateProductSchema,
} from '@lbeldi/shared';
import type { AuthUser } from '../auth/auth.types.js';
import { Auth, CurrentUser } from '../auth/decorators.js';
import { QueryPage, QueryText } from '../common/query.js';
import { ApiZodBody, ZodPipe } from '../common/zod.js';
import { ProductsService } from './products.service.js';

@ApiTags('products')
@Controller()
export class ProductsController {
  constructor(@Inject(ProductsService) private readonly products: ProductsService) {}

  @Get('products')
  @ApiOperation({ summary: 'Search products on sale' })
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'cooperative', required: false, description: 'Cooperative slug' })
  @ApiQuery({ name: 'region', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  list(
    @Query('q', QueryText) q?: string,
    @Query('category', QueryText) category?: string,
    @Query('cooperative', QueryText) cooperative?: string,
    @Query('region', QueryText) region?: string,
    @Query('page', QueryPage) page?: number,
  ) {
    return this.products.list({
      q,
      category,
      cooperative,
      region,
      page,
    });
  }

  @Get('products/:id')
  @ApiOperation({ summary: 'Read a product' })
  get(@Param('id') id: string, @CurrentUser() user?: AuthUser) {
    return this.products.get(id, user);
  }

  @Get('me/products')
  @ApiOperation({ summary: "List the cooperative's own products" })
  @Auth('COOP_OWNER')
  mine(@CurrentUser() user: AuthUser) {
    return this.products.listMine(user);
  }

  @Post('me/products')
  @ApiOperation({ summary: 'Add a product' })
  @Auth('COOP_OWNER')
  @ApiZodBody(productInputSchema)
  create(@CurrentUser() user: AuthUser, @Body(new ZodPipe(productInputSchema)) body: ProductInput) {
    return this.products.create(user, body);
  }

  @Patch('me/products/:id')
  @ApiOperation({ summary: 'Edit a product' })
  @Auth('COOP_OWNER')
  @ApiZodBody(updateProductSchema)
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodPipe(updateProductSchema)) body: UpdateProductInput,
  ) {
    return this.products.update(user, id, body);
  }

  @Delete('me/products/:id')
  @ApiOperation({ summary: 'Remove a product' })
  @Auth('COOP_OWNER')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.products.remove(user, id);
  }
}
