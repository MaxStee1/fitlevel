import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

export const COOKIE_NAME = 'access_token';
export type AuthedRequest = Request & { user?: { id: string; email: string } };

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) throw new UnauthorizedException();
    try {
      const p = await this.jwt.verifyAsync<{ sub: string; email: string }>(
        token,
      );
      req.user = { id: p.sub, email: p.email };
    } catch {
      throw new UnauthorizedException();
    }
    return true;
  }
}
