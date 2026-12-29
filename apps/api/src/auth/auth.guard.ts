import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  Inject,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Role } from '@lbeldi/shared';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthedRequest, AuthUser } from './auth.types.js';
import { AUTH_KEY } from './decorators.js';

/**
 * Global guard. Reads the bearer token when present so public routes can still
 * tailor their answer (for example, owners previewing an unverified cooperative),
 * and enforces @Auth() where it is declared. The role and the suspension come from the
 * database, so what an admin changes counts at once, not when the token runs out.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @Inject(JwtService) private readonly jwt: JwtService,
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(PrismaService) private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthedRequest>();
    const header = request.headers.authorization;
    if (header?.startsWith('Bearer ')) {
      request.user = await this.accountOf(header.slice(7));
    }

    const roles = this.reflector.getAllAndOverride<Role[] | undefined>(AUTH_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (roles === undefined) return true;
    if (!request.user) throw new UnauthorizedException();
    if (roles.length > 0 && !roles.includes(request.user.role)) throw new ForbiddenException();
    return true;
  }

  private async accountOf(token: string): Promise<AuthUser | undefined> {
    let id: string;
    try {
      id = (await this.jwt.verifyAsync<{ sub: string }>(token)).sub;
    } catch {
      return undefined;
    }
    const account = await this.prisma.user.findUnique({
      where: { id },
      select: { role: true, suspendedAt: true },
    });
    return account && !account.suspendedAt ? { id, role: account.role } : undefined;
  }
}
