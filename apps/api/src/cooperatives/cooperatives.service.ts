import { ForbiddenException, Injectable, NotFoundException, Inject } from '@nestjs/common';
import type {
  CooperativeDto,
  CooperativeSummaryDto,
  OpenCooperativeInput,
  Paginated,
  UpdateCooperativeInput,
} from '@lbeldi/shared';
import type { AuthUser } from '../auth/auth.types.js';
import { toCooperativeDto, toCooperativeSummary } from '../common/mappers.js';
import { slugify, uniqueSlug } from '../common/slug.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

const publicProducts = {
  where: { status: 'ACTIVE' as const, hiddenAt: null },
  include: { cooperative: true },
  orderBy: { createdAt: 'desc' as const },
};

@Injectable()
export class CooperativesService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async list(query: {
    region?: string;
    q?: string;
    page?: number;
    pageSize?: number;
  }): Promise<Paginated<CooperativeSummaryDto>> {
    const page = Math.max(1, query.page ?? 1);
    const pageSize = Math.min(50, Math.max(1, query.pageSize ?? 20));
    const where: Prisma.CooperativeWhereInput = {
      status: 'VERIFIED',
      ...(query.region ? { region: query.region } : {}),
      ...(query.q ? { name: { contains: query.q, mode: 'insensitive' } } : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.cooperative.findMany({
        where,
        include: {
          _count: { select: { products: { where: { status: 'ACTIVE', hiddenAt: null } } } },
        },
        orderBy: { verifiedAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.cooperative.count({ where }),
    ]);
    return { items: items.map(toCooperativeSummary), total, page, pageSize };
  }

  /** Public story page. Owners and admins can preview a cooperative before it is verified. */
  async getBySlug(slug: string, viewer?: AuthUser): Promise<CooperativeDto> {
    const coop = await this.prisma.cooperative.findUnique({
      where: { slug },
      include: {
        storySections: true,
        products: publicProducts,
        _count: { select: { products: { where: { status: 'ACTIVE', hiddenAt: null } } } },
      },
    });
    if (!coop) throw new NotFoundException();
    const canPreview = viewer && (viewer.role === 'ADMIN' || viewer.id === coop.ownerId);
    if (coop.status !== 'VERIFIED' && !canPreview) throw new NotFoundException();
    return toCooperativeDto(coop);
  }

  async getMine(user: AuthUser): Promise<CooperativeDto> {
    const coop = await this.prisma.cooperative.findUnique({
      where: { ownerId: user.id },
      include: { storySections: true, _count: { select: { products: true } } },
    });
    if (!coop) throw new NotFoundException('You do not have a cooperative');
    return toCooperativeDto(coop, { includePrivate: true });
  }

  /** A cooperative's first record. It stays out of the shop until an admin verifies it. */
  async firstRecord({ name, region }: OpenCooperativeInput) {
    const slug = await uniqueSlug(slugify(name), async (s) =>
      Boolean(await this.prisma.cooperative.findUnique({ where: { slug: s } })),
    );
    return { name, region, slug };
  }

  async open(user: AuthUser, input: OpenCooperativeInput): Promise<CooperativeDto> {
    const create = await this.firstRecord(input);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { role: 'COOP_OWNER', cooperative: { create } },
    });
    return this.getMine(user);
  }

  async updateMine(user: AuthUser, input: UpdateCooperativeInput): Promise<CooperativeDto> {
    const coop = await this.prisma.cooperative.findUnique({ where: { ownerId: user.id } });
    if (!coop) throw new ForbiddenException('You do not have a cooperative');
    const { storySections, ...fields } = input;

    await this.prisma.$transaction(async (tx) => {
      await tx.cooperative.update({ where: { id: coop.id }, data: fields });
      if (storySections) {
        await tx.storySection.deleteMany({ where: { cooperativeId: coop.id } });
        await tx.storySection.createMany({
          data: storySections.map((s, position) => ({
            cooperativeId: coop.id,
            position,
            title: s.title,
            body: s.body,
            imageUrl: s.imageUrl ?? null,
          })),
        });
      }
    });
    return this.getMine(user);
  }
}
