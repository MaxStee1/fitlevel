import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

// Detrás de Vercel y Render todas las peticiones llegan desde la misma IP,
// así que login y registro se limitan por correo y el resto por IP.
@Injectable()
export class AppThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, any>): Promise<string> {
    const email = req.body?.email;
    const isAuth = /^\/auth\/(login|register)/.test(req.originalUrl ?? '');
    if (isAuth && typeof email === 'string' && email.length <= 254) {
      return `auth:${email.trim().toLowerCase()}`;
    }
    return req.ip;
  }
}