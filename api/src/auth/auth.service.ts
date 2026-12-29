import {
  ConflictException,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { createHash, timingSafeEqual } from 'node:crypto';
import { ConfigService } from '@nestjs/config';

type PublicUser = { id: string; email: string; name: string | null };

@Injectable()
export class AuthService {
  // Hash falso para que login tarde lo mismo exista o no el correo
  private readonly dummyHash = argon2.hash(
    'contraseña-falsa-para-igualar-tiempos',
  );

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  private toPublic(u: PublicUser): PublicUser {
    return { id: u.id, email: u.email, name: u.name };
  }

  private sign(u: PublicUser) {
    return this.jwt.signAsync({ sub: u.id, email: u.email });
  }

  private checkInvite(code: string) {
    const expected = this.config.get<string>('INVITE_CODE');
    if (!expected)
      throw new ForbiddenException('El registro está cerrado por ahora');
    const digest = (s: string) => createHash('sha256').update(s).digest();
    if (!timingSafeEqual(digest(code), digest(expected))) {
      throw new ForbiddenException('Código de invitación incorrecto');
    }
  }

  async register(dto: RegisterDto) {
    this.checkInvite(dto.inviteCode);
    const passwordHash = await argon2.hash(dto.password);
    try {
      const user = await this.prisma.user.create({
        data: {
          email: dto.email,
          passwordHash,
          name: dto.name?.trim() || null,
        },
      });
      return { user: this.toPublic(user), token: await this.sign(user) };
    } catch (e) {
      if ((e as { code?: string }).code === 'P2002') {
        throw new ConflictException('Ese correo ya está registrado');
      }
      throw e;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    const hash = user?.passwordHash ?? (await this.dummyHash);
    const ok = await argon2.verify(hash, dto.password).catch(() => false);
    if (!user || !ok) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }
    return { user: this.toPublic(user), token: await this.sign(user) };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    return this.toPublic(user);
  }
}
