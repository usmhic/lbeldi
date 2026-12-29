import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  Inject,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import type { AuthResponse, LoginInput, RegisterInput, UserDto } from '@lbeldi/shared';
import { toUserDto } from '../common/mappers.js';
import { slugify, uniqueSlug } from '../common/slug.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AuthService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(JwtService) private readonly jwt: JwtService,
  ) {}

  async register(input: RegisterInput): Promise<AuthResponse> {
    const email = input.email.toLowerCase();
    if (await this.prisma.user.findUnique({ where: { email } })) {
      throw new ConflictException('An account with this email already exists');
    }
    const isCoop = input.accountType === 'cooperative';
    if (isCoop && (!input.cooperativeName || !input.region)) {
      throw new BadRequestException('Cooperative name and region are required');
    }
    const passwordHash = await bcrypt.hash(input.password, 10);
    const slug = isCoop
      ? await uniqueSlug(slugify(input.cooperativeName!), async (s) =>
          Boolean(await this.prisma.cooperative.findUnique({ where: { slug: s } })),
        )
      : null;

    const user = await this.prisma.user.create({
      data: {
        email,
        name: input.name,
        passwordHash,
        role: isCoop ? 'COOP_OWNER' : 'BUYER',
        ...(input.locale ? { locale: input.locale } : {}),
        ...(isCoop
          ? {
              cooperative: {
                create: { name: input.cooperativeName!, region: input.region!, slug: slug! },
              },
            }
          : {}),
      },
      include: { cooperative: { select: { id: true } } },
    });
    return this.issue(toUserDto(user));
  }

  async login(input: LoginInput): Promise<AuthResponse> {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
      include: { cooperative: { select: { id: true } } },
    });
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new UnauthorizedException('Email or password is incorrect');
    }
    // Only said to someone who knows the password.
    if (user.suspendedAt) throw new ForbiddenException('This account is suspended');
    return this.issue(toUserDto(user));
  }

  async me(userId: string): Promise<UserDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { cooperative: { select: { id: true } } },
    });
    if (!user) throw new UnauthorizedException();
    return toUserDto(user);
  }

  private async issue(user: UserDto): Promise<AuthResponse> {
    const token = await this.jwt.signAsync({ sub: user.id, role: user.role });
    return { token, user };
  }
}
