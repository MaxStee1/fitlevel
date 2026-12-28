'use client';

import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { LEVEL_COLORS, MUSCLE_LABELS, fmt } from '@/lib/types';
import type { MusclesResponse } from '@/lib/types';

type Order = 'points' | 'neglected';

const today = () => new Date().toLocaleDateString('sv');
const since = (days: number | null) =>
  days === null ? 'Sin entrenar' : days === 0 ? 'Hoy' : days === 1 ? 'Ayer' : `Hace ${days} días`;

export function MusclesTab() {
  const [data, setData] = useState<MusclesResponse | null>(null);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<Order>('points');

  useEffect(() => {
    api<MusclesResponse>(`/stats/muscles?today=${today()}`)
      .then(setData)
      .catch(() => setError('No se pudo cargar los músculos'));
  }, []);

  const rows = useMemo(() => {
    const list = [...(data?.muscles ?? [])];
    if (order === 'neglected') {
      // Primero los que nunca se entrenaron y luego los más antiguos
      list.sort(
        (a, b) => (b.daysSince ?? Infinity) - (a.daysSince ?? Infinity) || b.points - a.points,
      );
    }
    return list;
  }, [data, order]);

  if (error) return <p className="mt-4 text-red-300">{error}</p>;
  if (!data) return <p className="mt-4 text-zinc-400">Cargando…</p>;

  const weekTotal = data.muscles.reduce((acc, m) => acc + m.weekPoints, 0);

  return (
    <>
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-sm text-zinc-400">
          Últimos 7 días: <b className="text-zinc-100">{fmt(weekTotal)}</b> series efectivas
        </p>
        <select
          value={order}
          onChange={(e) => setOrder(e.target.value as Order)}
          aria-label="Ordenar músculos"
          className="rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm"
        >
          <option value="points">Por puntos</option>
          <option value="neglected">Más descuidados</option>
        </select>
      </div>

      <ul className="mt-3 space-y-2">
        {rows.map((m) => {
          const neglected = m.daysSince === null || m.daysSince >= 7;
          return (
            <li key={m.muscle} className="rounded-xl border border-zinc-800 p-3">
              <div className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 font-medium">
                  <i
                    className="inline-block size-3 rounded-full"
                    style={{ background: LEVEL_COLORS[m.key] }}
                  />
                  {MUSCLE_LABELS[m.muscle]}
                </p>
                <p className="text-sm text-zinc-400">
                  {m.name} · {fmt(m.points)} pts
                </p>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded bg-zinc-800">
                <div
                  className="h-full"
                  style={{ width: `${m.progress * 100}%`, background: LEVEL_COLORS[m.key] }}
                />
              </div>
              <p className="mt-1 text-xs text-zinc-500">
                {m.nextLevel ? `Faltan ${fmt(m.pointsToNext)} para ${m.nextLevel}` : 'Nivel máximo'}
              </p>
              <div className="mt-2 flex justify-between text-sm">
                <span className={neglected ? 'text-amber-400' : 'text-zinc-300'}>
                  {since(m.daysSince)}
                </span>
                <span className="text-zinc-300">{fmt(m.weekPoints)} series (7 días)</span>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-3 text-xs text-zinc-500">
        Series efectivas: 1 por músculo principal y 0,5 por secundario. En ámbar, los músculos sin
        trabajar hace 7 días o más.
      </p>
    </>
  );
}