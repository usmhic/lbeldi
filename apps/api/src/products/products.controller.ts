import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Inject } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import {
  type ProductInput,
  type UpdateProductInput,
  productInputSchema,
  updateProductSchema,
} from '@lbeldi/shared';
import type { AuthUser } from '../auth/auth.types.js';
import { Auth, CurrentUser } from '../auth/decorators.js';
import { ApiZodBody, ZodPipe } from '../common/zod.js';
import { ProductsService } from './products.service.js';

@ApiTags('products')
@Controller()
export class ProductsController {
  constructor(@Inject(ProductsService) private readonly products: ProductsService) {}

  @Get('products')
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'cooperative', required: false, description: 'Cooperative slug' })
  @ApiQuery({ name: 'region', required: false })
  @ApiQuery({ name: 'page', required: false })
  list(
    @Query('q') q?: string,
    @Query('category') category?: string,
    @Query('cooperative') cooperative?: string,
    @Query('region') region?: string,
    @Query('page') page?: string,
  ) {
    return this.products.list({
      q,
      category,
      cooperative,
      region,
      page: page ? Number(page) : undefined,
    });
  }

  @Get('products/:id')
  get(@Param('id') id: string, @CurrentUser() user?: AuthUser) {
    return this.products.get(id, user);
  }

  @Get('me/products')
  @Auth('COOP_OWNER')
  mine(@CurrentUser() user: AuthUser) {
    return this.products.listMine(user);
  }

  @Post('me/products')
  @Auth('COOP_OWNER')
  @ApiZodBody(productInputSchema)
  create(@CurrentUser() user: AuthUser, @Body(new ZodPipe(productInputSchema)) body: ProductInput) {
    return this.products.create(user, body);
  }

  @Patch('me/products/:id')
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
  @Auth('COOP_OWNER')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.products.remove(user, id);
  }
}
