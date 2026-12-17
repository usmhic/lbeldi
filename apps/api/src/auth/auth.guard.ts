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
import type { AuthedRequest, AuthUser } from './auth.types.js';
import { AUTH_KEY } from './decorators.js';

/**
 * Global guard. Reads the bearer token when present so public routes can still
 * tailor their answer (for example, owners previewing an unverified cooperative),
 * and enforces @Auth() where it is declared.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @Inject(JwtService) private readonly jwt: JwtService,
    @Inject(Reflector) private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthedRequest>();
    const header = request.headers.authorization;
    if (header?.startsWith('Bearer ')) {
      try {
        const payload = await this.jwt.verifyAsync<{ sub: string; role: Role }>(header.slice(7));
        request.user = { id: payload.sub, role: payload.role } satisfies AuthUser;
      } catch {
        request.user = undefined;
      }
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
}
