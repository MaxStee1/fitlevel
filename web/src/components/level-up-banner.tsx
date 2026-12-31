'use client';

import { Sparkles } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { LEVEL_COLORS, MUSCLE_LABELS } from '@/lib/types';
import type { Muscle } from '@/lib/types';

export type LevelUp = { muscle: Muscle; name: string; key: string };

export function LevelUpBanner({ ups }: { ups: LevelUp[] }) {
  const reduce = useReducedMotion();

  return (
    <AnimatePresence>
      {ups.length > 0 && (
        <motion.div
          key={ups.map((u) => `${u.muscle}-${u.key}`).join('|')}
          role="status"
          initial={reduce ? false : { opacity: 0, scale: 0.92, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 18 }}
          className="mt-4 rounded-2xl border border-gold/60 bg-gold/10 p-4"
          style={{ boxShadow: '0 0 28px -12px var(--gold)' }}
        >
          <p className="flex items-center gap-2 font-heading text-2xl font-semibold uppercase text-gold">
            <Sparkles className="size-5" />
            ¡Subiste de nivel!
          </p>
          <ul className="mt-2 space-y-1">
            {ups.map((u) => (
              <li key={u.muscle} className="flex items-center gap-2 text-sm">
                <i className="size-3 rounded-full" style={{ background: LEVEL_COLORS[u.key] }} />
                {MUSCLE_LABELS[u.muscle]} → <b>{u.name}</b>
              </li>
            ))}
          </ul>
        </motion.div>
      )}
    </AnimatePresence>
  );
}