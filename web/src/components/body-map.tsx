'use client';

import { LEVEL_COLORS, MUSCLE_LABELS } from '@/lib/types';
import type { Muscle, MuscleStat } from '@/lib/types';

const MIRROR = 'translate(200 0) scale(-1 1)';

const DEL = 'M72 66Q58 66 54 82Q52 94 60 98Q70 90 74 76Z';
const ARM = 'M58 100Q46 104 44 124L58 126Q62 114 62 100Z';
const FOR = 'M44 130Q38 152 36 176L46 178Q52 154 56 130Z';

const VIEWS: Record<'front' | 'back', [Muscle, string][]> = {
  front: [
    ['HOMBROS', DEL],
    ['PECHO', 'M100 76L76 74Q70 86 74 100Q86 108 100 104Z'],
    ['ABDOMEN', 'M100 108L86 108L88 160Q94 166 100 166Z'],
    ['BICEPS', ARM],
    ['ANTEBRAZO', FOR],
    ['CUADRICEPS', 'M76 176Q68 210 72 246L94 246Q98 210 98 178Q88 172 76 176Z'],
    ['GEMELOS', 'M73 258Q69 290 74 322L88 322Q94 290 92 258Z'],
  ],
  back: [
    ['DORSAL', 'M88 84L76 76Q68 92 72 112Q80 132 96 134L100 116Q92 100 88 84Z'],
    ['TRAPECIO', 'M100 58Q86 62 76 68L88 82Q96 96 100 112Z'],
    ['HOMBROS', DEL],
    ['LUMBAR', 'M100 136L88 138Q86 150 90 160L100 160Z'],
    ['TRICEPS', ARM],
    ['ANTEBRAZO', FOR],
    ['GLUTEOS', 'M100 164L74 166Q68 180 76 194Q92 198 100 190Z'],
    ['ISQUIOS', 'M76 198Q68 222 72 250L94 250Q98 222 98 200Q88 196 76 198Z'],
    ['GEMELOS', 'M73 258Q66 282 74 322L90 322Q96 290 92 258Z'],
  ],
};

function Half() {
  return (
    <>
      <path d="M60 70Q44 72 40 96Q38 116 42 130L56 132Q60 112 64 92Z" />
      <path d="M42 130Q36 150 33 178L45 182Q52 156 56 132Z" />
      <circle cx="39" cy="189" r="7" />
      <path d="M100 62L72 64Q60 68 62 98Q64 130 74 168L100 172Z" />
      <path d="M74 168Q64 205 70 252L97 252Q102 205 100 172Z" />
      <path d="M70 252Q66 290 72 330L90 330Q98 290 97 252Z" />
      <path d="M70 330L92 330L94 346L64 346Z" />
    </>
  );
}

type Props = {
  stats: Record<Muscle, MuscleStat> | null;
  selected: Muscle | null;
  onSelect: (m: Muscle) => void;
};

export function BodyMap({ stats, selected, onSelect }: Props) {
  return (
    <div className="flex justify-center gap-2">
      {(['front', 'back'] as const).map((view) => (
        <svg
          key={view}
          viewBox="0 0 200 372"
          className="w-1/2 max-w-[240px]"
          role="group"
          aria-label={view === 'front' ? 'Vista frontal' : 'Vista de espalda'}
        >
          <g className="fill-accent">
            <circle cx="100" cy="30" r="17" />
            <rect x="92" y="44" width="16" height="18" rx="6" />
            <Half />
            <g transform={MIRROR}>
              <Half />
            </g>
          </g>

          {VIEWS[view].map(([m, d]) => {
            const s = stats?.[m];
            const level = s?.level ?? 0;
            const color = LEVEL_COLORS[s?.key ?? 'gris'];
            const glow = level >= 4 ? `drop-shadow(0 0 ${level === 5 ? 5 : 3}px ${color})` : undefined;
            const on = selected === m;
            return (
              <g
                key={m}
                role="button"
                tabIndex={0}
                aria-label={`${MUSCLE_LABELS[m]}: ${s?.name ?? 'Gris'}`}
                onClick={() => onSelect(m)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(m);
                  }
                }}
                className="cursor-pointer"
                style={{ filter: glow }}
                fill={color}
                fillOpacity={level === 0 ? 0.6 : 1}
                stroke={on ? 'var(--foreground)' : 'var(--card)'}
                strokeWidth={on ? 2 : 1}
                strokeLinejoin="round"
              >
                <path d={d} />
                <path d={d} transform={MIRROR} />
              </g>
            );
          })}

          <text x="100" y="368" textAnchor="middle" className="fill-muted-foreground" fontSize="11">
            {view === 'front' ? 'Frente' : 'Espalda'}
          </text>
        </svg>
      ))}
    </div>
  );
}