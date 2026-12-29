'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { WakeNotice } from '@/components/wake-notice';

const input =
  'mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 outline-none focus:border-emerald-500';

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
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4">
      <h1 className="text-2xl font-bold">FitLevel</h1>
      <p className="mt-1 text-sm text-zinc-400">{isRegister ? 'Crea tu cuenta' : 'Inicia sesión'}</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        {isRegister && (
          <label className="block text-sm">
            <span className="text-zinc-400">Nombre (opcional)</span>
            <input name="name" maxLength={50} autoComplete="name" className={input} />
          </label>
        )}
        <label className="block text-sm">
          <span className="text-zinc-400">Correo</span>
          <input name="email" type="email" required maxLength={254} autoComplete="email" className={input} />
        </label>
        <label className="block text-sm">
          <span className="text-zinc-400">Contraseña</span>
          <input
            name="password"
            type="password"
            required
            minLength={isRegister ? 10 : 1}
            maxLength={128}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            className={input}
          />
        </label>
        {isRegister && (
          <label className="block text-sm">
            <span className="text-zinc-400">Código de invitación</span>
            <input
              name="inviteCode"
              required
              maxLength={100}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              className={input}
            />
          </label>
        )}
        {isRegister && (
          <p className="text-xs text-zinc-500">
            Mínimo 10 caracteres. Guardamos tu correo, tu nombre (si lo indicas) y tus registros de
            entrenamiento. Tu contraseña se guarda cifrada.
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-lg bg-red-950 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}
        <button
          disabled={busy}
          className="w-full rounded-lg bg-emerald-600 py-2.5 font-semibold hover:bg-emerald-500 disabled:opacity-60"
        >
          {busy ? 'Un momento…' : isRegister ? 'Crear cuenta' : 'Entrar'}
        </button>

        {(loading || busy) && <WakeNotice key={busy ? 'busy' : 'load'} />}
        
      </form>

      <p className="mt-6 text-center text-sm text-zinc-400">
        {isRegister ? '¿Ya tienes cuenta? ' : '¿No tienes cuenta? '}
        <Link href={isRegister ? '/login' : '/register'} className="text-emerald-400 hover:underline">
          {isRegister ? 'Inicia sesión' : 'Regístrate'}
        </Link>
      </p>
    </main>
  );
}