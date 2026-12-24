import { Body, Controller, Get, HttpCode, Post, Inject } from '@nestjs/common';
import { ApiOperation, ApiTags, ApiTooManyRequestsResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { type LoginInput, type RegisterInput, loginSchema, registerSchema } from '@lbeldi/shared';
import { ApiZodBody, ZodPipe } from '../common/zod.js';
import { loadConfig } from '../config.js';
import { AuthService } from './auth.service.js';
import type { AuthUser } from './auth.types.js';
import { Auth, CurrentUser } from './decorators.js';

/** Sign-in and registration get a tighter per-client limit to slow down password guessing. */
const authLimit = { default: { ttl: 60_000, limit: () => loadConfig().authRateLimit } };

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Create a buyer or a cooperative account' })
  @Throttle(authLimit)
  @ApiTooManyRequestsResponse()
  @ApiZodBody(registerSchema)
  register(@Body(new ZodPipe(registerSchema)) body: RegisterInput) {
    return this.auth.register(body);
  }

  @Post('login')
  @ApiOperation({ summary: 'Sign in and receive a token' })
  @Throttle(authLimit)
  @ApiTooManyRequestsResponse()
  @HttpCode(200)
  @ApiZodBody(loginSchema)
  login(@Body(new ZodPipe(loginSchema)) body: LoginInput) {
    return this.auth.login(body);
  }

  @Get('me')
  @ApiOperation({ summary: 'Read the signed-in account' })
  @Auth()
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id);
  }
}
