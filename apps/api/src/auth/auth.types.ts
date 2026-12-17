import type { Role } from '@lbeldi/shared';
import type { Request } from 'express';

export interface AuthUser {
  id: string;
  role: Role;
}

export interface AuthedRequest extends Request {
  user?: AuthUser;
}
