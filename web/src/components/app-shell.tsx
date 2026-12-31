'use client';

import { History, House, LogOut, Plus, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { WakeNotice } from '@/components/wake-notice';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

const items = [
  { href: '/', label: 'Inicio', icon: House },
  { href: '/registrar', label: 'Registrar', icon: Plus },
  { href: '/historial', label: 'Historial', icon: History },
  { href: '/progreso', label: 'Progreso', icon: TrendingUp },
];

const LEVEL_DOTS = ['bg-level-0', 'bg-level-1', 'bg-level-2', 'bg-level-3', 'bg-level-4', 'bg-level-5'];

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
        <div className="flex items-center gap-2">
          <span className="font-heading text-xl font-semibold uppercase tracking-wide">FitLevel</span>
          <span className="flex gap-0.5" aria-hidden="true">
            {LEVEL_DOTS.map((c) => (
              <i key={c} className={cn('size-1.5 rounded-full', c)} />
            ))}
          </span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => logout()} aria-label="Cerrar sesión">
          <LogOut />
        </Button>
      </header>

      <div className="mx-auto max-w-2xl px-4 pb-28 pt-6">{children}</div>

      <nav className="fixed inset-x-0 bottom-0 border-t border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl">
          {items.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex flex-1 flex-col items-center gap-1 py-2.5 text-xs transition-colors',
                  active ? 'font-semibold text-primary' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {active && <span className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-primary" />}
                <Icon className="size-5" />
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}