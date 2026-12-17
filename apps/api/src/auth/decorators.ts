import {
  type ExecutionContext,
  SetMetadata,
  applyDecorators,
  createParamDecorator,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import type { Role } from '@lbeldi/shared';
import type { AuthedRequest, AuthUser } from './auth.types.js';

export const AUTH_KEY = 'lbeldi:auth';

/** Requires a signed-in user; when roles are given, the user must have one of them. */
export function Auth(...roles: Role[]) {
  return applyDecorators(SetMetadata(AUTH_KEY, roles), ApiBearerAuth());
}

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): AuthUser | undefined => {
    return ctx.switchToHttp().getRequest<AuthedRequest>().user;
  },
);
