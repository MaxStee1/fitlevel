'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/lib/auth';

export default function Home() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (loading || !user) {
    return <main className="grid min-h-screen place-items-center text-zinc-400">Cargando…</main>;
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-bold">Hola, {user.name ?? user.email}</h1>
      <p className="mt-2 text-zinc-400">Tu sesión está activa. Aquí irá tu dashboard.</p>
      <button
        onClick={async () => {
          await logout();
          router.replace('/login');
        }}
        className="mt-6 rounded-lg border border-zinc-700 px-4 py-2 hover:bg-zinc-900"
      >
        Cerrar sesión
      </button>
    </main>
  );
}