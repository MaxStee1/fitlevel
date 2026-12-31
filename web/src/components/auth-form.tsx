'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { WakeNotice } from '@/components/wake-notice';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

const LEVEL_DOTS = ['bg-level-0', 'bg-level-1', 'bg-level-2', 'bg-level-3', 'bg-level-4', 'bg-level-5'];

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const { user, loading, login, register } = useAuth();
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  useEffect(() => {
    if (!loading && user) router.replace('/');
  }, [loading, user, router]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get('email') ?? '');
    const password = String(f.get('password') ?? '');
    const name = String(f.get('name') ?? '').trim();
    const inviteCode = String(f.get('inviteCode') ?? '').trim();
    setError('');
    setBusy(true);
    try {
      if (isRegister) await register(email, password, inviteCode, name || undefined);
      else await login(email, password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo conectar con el servidor');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4 py-10">
      <div className="flex items-center gap-1.5" aria-hidden="true">
        {LEVEL_DOTS.map((c) => (
          <i key={c} className={cn('size-2.5 rounded-full', c)} />
        ))}
      </div>
      <h1 className="mt-3 text-5xl font-semibold uppercase">FitLevel</h1>
      <p className="mt-1 text-muted-foreground">
        {isRegister ? 'Crea tu cuenta y empieza a subir de nivel' : 'Inicia sesión para seguir tu progreso'}
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        {isRegister && (
          <div className="space-y-2">
            <Label htmlFor="name">Nombre (opcional)</Label>
            <Input id="name" name="name" maxLength={50} autoComplete="name" />
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="email">Correo</Label>
          <Input id="email" name="email" type="email" required maxLength={254} autoComplete="email" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={isRegister ? 10 : 1}
            maxLength={128}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
        </div>
        {isRegister && (
          <div className="space-y-2">
            <Label htmlFor="inviteCode">Código de invitación</Label>
            <Input
              id="inviteCode"
              name="inviteCode"
              required
              maxLength={100}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
            />
          </div>
        )}
        {isRegister && (
          <p className="text-xs text-muted-foreground/70">
            Mínimo 10 caracteres. Guardamos tu correo, tu nombre (si lo indicas) y tus registros de
            entrenamiento. Tu contraseña se guarda cifrada.
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-lg bg-destructive/15 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? 'Un momento…' : isRegister ? 'Crear cuenta' : 'Entrar'}
        </Button>
        {(loading || busy) && <WakeNotice key={busy ? 'busy' : 'load'} />}
      </form>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        {isRegister ? '¿Ya tienes cuenta? ' : '¿No tienes cuenta? '}
        <Link href={isRegister ? '/login' : '/register'} className="text-primary hover:underline">
          {isRegister ? 'Inicia sesión' : 'Regístrate'}
        </Link>
      </p>
    </main>
  );
}