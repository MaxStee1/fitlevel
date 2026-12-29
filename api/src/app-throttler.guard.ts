import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

// Detrás de Vercel y Render todas las peticiones llegan desde la misma IP,
// así que login y registro se limitan por correo y el resto por IP.
@Injectable()
export class AppThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, any>): Promise<string> {
    const url: string = req.originalUrl ?? '';
    // Todos los registros comparten un único contador: frena la búsqueda del código
    if (/^\/auth\/register/.test(url)) return 'auth:register';
    const email = req.body?.email;
    if (
      /^\/auth\/login/.test(url) &&
      typeof email === 'string' &&
      email.length <= 254
    ) {
      return `auth:${email.trim().toLowerCase()}`;
    }
    return req.ip;
  }
}
