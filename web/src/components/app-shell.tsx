'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useAuth } from '@/lib/auth';
import { WakeNotice } from '@/components/wake-notice';

const items = [
  { href: '/', label: 'Inicio' },
  { href: '/registrar', label: 'Registrar' },
  { href: '/historial', label: 'Historial' },
  { href: '/progreso', label: 'Progreso' },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <main className="grid min-h-screen place-items-center px-4 text-center text-muted-foreground">
        <div>
          Cargando…
          <WakeNotice />
        </div>
      </main>
    );
  }
  
  return (
    <>
      <header className="mx-auto flex max-w-2xl items-center justify-between px-4 pt-4">
        <span className="font-bold">FitLevel</span>
        <button onClick={() => logout()} className="text-sm text-muted-foreground hover:text-foreground">
          Cerrar sesión
        </button>
      </header>
      <div className="mx-auto max-w-2xl px-4 pb-24 pt-6">{children}</div>
      <nav className="fixed inset-x-0 bottom-0 border-t border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl">
          {items.map((i) => {
            const active = pathname === i.href;
            return (
              <Link
                key={i.href}
                href={i.href}
                className={`flex-1 py-3 text-center text-sm ${
                  active ? 'font-semibold text-primary' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {i.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}