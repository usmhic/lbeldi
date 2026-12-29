import { Inject, Injectable } from '@nestjs/common';
import type { AuditAction, AuditEntryDto, Paginated } from '@lbeldi/shared';
import type { AuthUser } from '../auth/auth.types.js';
import { toAuditEntryDto } from '../common/mappers.js';
import { pageOf } from '../common/page.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

export interface AuditRecord {
  action: AuditAction;
  targetType: 'cooperative' | 'user' | 'product' | 'order';
  targetId: string;
  label: string;
  note?: string;
}

/** Who did what in the admin panel. */
@Injectable()
export class AuditService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  /** Writes in the transaction of the change itself: neither exists without the other. */
  async record(tx: Prisma.TransactionClient, actor: AuthUser, entry: AuditRecord): Promise<void> {
    const { email } = await tx.user.findUniqueOrThrow({ where: { id: actor.id } });
    await tx.auditEntry.create({
      data: { ...entry, note: entry.note || null, actorId: actor.id, actorEmail: email },
    });
  }

  async list(page?: number): Promise<Paginated<AuditEntryDto>> {
    const { skip, take, ...position } = pageOf(page, 50);
    const [items, total] = await Promise.all([
      this.prisma.auditEntry.findMany({ orderBy: { createdAt: 'desc' }, skip, take }),
      this.prisma.auditEntry.count(),
    ]);
    return { items: items.map(toAuditEntryDto), total, ...position };
  }
}
