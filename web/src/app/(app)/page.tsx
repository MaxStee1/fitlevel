'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth';

export default function Home() {
  const { user } = useAuth();
  return (
    <>
      <h1 className="text-2xl font-bold">Hola, {user?.name ?? user?.email}</h1>
      <p className="mt-2 text-zinc-400">Aquí irá tu dashboard con el mapa muscular y tus niveles.</p>
      <div className="mt-6 grid gap-3">
        <Link
          href="/registrar"
          className="rounded-xl bg-emerald-600 px-4 py-3 text-center font-semibold hover:bg-emerald-500"
        >
          Registrar ejercicio
        </Link>
        <Link
          href="/historial"
          className="rounded-xl border border-zinc-700 px-4 py-3 text-center hover:bg-zinc-900"
        >
          Ver historial
        </Link>
      </div>
    </>
  );
}