import { ForbiddenException, Injectable, NotFoundException, Inject } from '@nestjs/common';
import {
  type Paginated,
  type ProductDto,
  type ProductInput,
  type UpdateProductInput,
  localize,
} from '@lbeldi/shared';
import type { AuthUser } from '../auth/auth.types.js';
import { toProductDto } from '../common/mappers.js';
import { slugify, uniqueSlug } from '../common/slug.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

export interface ProductQuery {
  q?: string;
  category?: string;
  cooperative?: string;
  region?: string;
  page?: number;
  pageSize?: number;
}

@Injectable()
export class ProductsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  /** Only products on sale from verified cooperatives are public. */
  async list(query: ProductQuery): Promise<Paginated<ProductDto>> {
    const page = Math.max(1, query.page ?? 1);
    const pageSize = Math.min(60, Math.max(1, query.pageSize ?? 24));
    const where: Prisma.ProductWhereInput = {
      status: 'ACTIVE',
      hiddenAt: null,
      cooperative: {
        status: 'VERIFIED',
        ...(query.cooperative ? { slug: query.cooperative } : {}),
        ...(query.region ? { region: query.region } : {}),
      },
      ...(query.category ? { category: query.category } : {}),
      ...(query.q
        ? {
            OR: ['en', 'fr', 'es', 'ar'].map((locale) => ({
              title: { path: [locale], string_contains: query.q, mode: 'insensitive' },
            })),
          }
        : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: { cooperative: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.product.count({ where }),
    ]);
    return { items: items.map(toProductDto), total, page, pageSize };
  }

  async get(id: string, viewer?: AuthUser): Promise<ProductDto> {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { cooperative: true },
    });
    if (!product) throw new NotFoundException();
    const isPublic =
      product.status === 'ACTIVE' && !product.hiddenAt && product.cooperative.status === 'VERIFIED';
    const canPreview =
      viewer && (viewer.role === 'ADMIN' || viewer.id === product.cooperative.ownerId);
    if (!isPublic && !canPreview) throw new NotFoundException();
    return toProductDto(product);
  }

  async listMine(user: AuthUser): Promise<ProductDto[]> {
    const coop = await this.myCooperative(user);
    const products = await this.prisma.product.findMany({
      where: { cooperativeId: coop.id },
      include: { cooperative: true },
      orderBy: { createdAt: 'desc' },
    });
    return products.map(toProductDto);
  }

  async create(user: AuthUser, input: ProductInput): Promise<ProductDto> {
    const coop = await this.myCooperative(user);
    const base = input.slug ?? slugify(localize(input.title, 'en'));
    const slug = await uniqueSlug(base, async (s) =>
      Boolean(
        await this.prisma.product.findUnique({
          where: { cooperativeId_slug: { cooperativeId: coop.id, slug: s } },
        }),
      ),
    );
    const product = await this.prisma.product.create({
      data: { ...input, slug, cooperativeId: coop.id },
      include: { cooperative: true },
    });
    return toProductDto(product);
  }

  async update(user: AuthUser, id: string, input: UpdateProductInput): Promise<ProductDto> {
    await this.ownedProduct(user, id);
    const product = await this.prisma.product.update({
      where: { id },
      data: input,
      include: { cooperative: true },
    });
    return toProductDto(product);
  }

  /** Products that were ordered are archived instead of deleted, so order history stays intact. */
  async remove(user: AuthUser, id: string): Promise<{ archived: boolean }> {
    await this.ownedProduct(user, id);
    const ordered = await this.prisma.orderItem.count({ where: { productId: id } });
    if (ordered > 0) {
      await this.prisma.product.update({ where: { id }, data: { status: 'ARCHIVED' } });
      return { archived: true };
    }
    await this.prisma.product.delete({ where: { id } });
    return { archived: false };
  }

  private async myCooperative(user: AuthUser) {
    const coop = await this.prisma.cooperative.findUnique({ where: { ownerId: user.id } });
    if (!coop) throw new ForbiddenException('You do not have a cooperative');
    return coop;
  }

  private async ownedProduct(user: AuthUser, id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { cooperative: true },
    });
    if (!product || product.cooperative.ownerId !== user.id) throw new NotFoundException();
    return product;
  }
}
