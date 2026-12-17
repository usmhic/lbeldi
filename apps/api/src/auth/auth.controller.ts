import { Body, Controller, Get, HttpCode, Post, Inject } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { type LoginInput, type RegisterInput, loginSchema, registerSchema } from '@lbeldi/shared';
import { ApiZodBody, ZodPipe } from '../common/zod.js';
import { AuthService } from './auth.service.js';
import type { AuthUser } from './auth.types.js';
import { Auth, CurrentUser } from './decorators.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Post('register')
  @ApiZodBody(registerSchema)
  register(@Body(new ZodPipe(registerSchema)) body: RegisterInput) {
    return this.auth.register(body);
  }

  @Post('login')
  @HttpCode(200)
  @ApiZodBody(loginSchema)
  login(@Body(new ZodPipe(loginSchema)) body: LoginInput) {
    return this.auth.login(body);
  }

  @Get('me')
  @Auth()
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id);
  }
}
