'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { BodyMap } from '@/components/body-map';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { LEVEL_COLORS, MUSCLE_LABELS, fmt, formatWeight } from '@/lib/types';
import type {
  Entry, Exercise, Muscle, MuscleStat, MusclesResponse, Overview,
} from '@/lib/types';

const WEEKLY_GOAL = 4;
const today = () => new Date().toLocaleDateString('sv');
const shortDate = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' });

const card = 'rounded-xl border border-border bg-card p-4';

export default function Dashboard() {
  const { user } = useAuth();
  const [muscles, setMuscles] = useState<MusclesResponse | null>(null);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selected, setSelected] = useState<Muscle | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api<MusclesResponse>('/stats/muscles'),
      api<Overview>(`/stats/overview?today=${today()}`),
      api<Entry[]>('/entries'),
      api<Exercise[]>('/exercises'),
    ])
      .then(([m, o, e, x]) => {
        setMuscles(m);
        setOverview(o);
        setEntries(e);
        setExercises(x);
      })
      .catch(() => setError('No se pudo cargar tu dashboard'));
  }, []);

  const byMuscle = useMemo(
    () =>
      muscles
        ? (Object.fromEntries(muscles.muscles.map((s) => [s.muscle, s])) as Record<Muscle, MuscleStat>)
        : null,
    [muscles],
  );

  const contributions = useMemo(() => {
    if (!selected) return [];
    const byId = new Map(exercises.map((x) => [x.id, x]));
    const acc = new Map<string, number>();
    for (const e of entries) {
      const ex = byId.get(e.exerciseId);
      if (!ex) continue;
      const f = ex.primary.includes(selected) ? 1 : ex.secondary.includes(selected) ? 0.5 : 0;
      if (f) acc.set(e.exerciseName, (acc.get(e.exerciseName) ?? 0) + e.sets * f);
    }
    return [...acc.entries()].sort((a, b) => b[1] - a[1]);
  }, [selected, entries, exercises]);

  const toggleSelected = (m: Muscle) => setSelected((cur) => (cur === m ? null : m));

  if (error) return <p className="text-destructive">{error}</p>;
  if (!muscles || !overview || !byMuscle) return <p className="text-muted-foreground">Cargando…</p>;

  const sel = selected ? byMuscle[selected] : null;
  const maxWeek = Math.max(1, ...overview.weeklySets.map((w) => w.sets));
  const stats = [
    { label: 'Esta semana', value: `${overview.thisWeekDays}/${WEEKLY_GOAL}`, hint: 'días entrenados' },
    { label: 'Días totales', value: String(overview.totals.days), hint: 'entrenados' },
    { label: 'Series', value: String(overview.totals.sets), hint: 'en total' },
    { label: 'Volumen', value: overview.totals.volumeKg.toLocaleString('es-CL'), hint: 'kg levantados' },
  ];

  return (
    <>
      <h1 className="text-3xl font-semibold uppercase">Hola, {user?.name ?? user?.email}</h1>

      {overview.totals.sets === 0 && (
        <p className="mt-3 rounded-lg bg-card px-3 py-2 text-sm text-foreground/80">
          Aún no hay datos.{' '}
          <Link href="/registrar" className="text-primary hover:underline">
            Registra tu primer ejercicio
          </Link>{' '}
          y verás cómo se colorean tus músculos.
        </p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3">
        {stats.map((s) => (
          <div key={s.label} className={card}>
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="font-heading text-4xl font-semibold">{s.value}</p>
            <p className="text-xs text-muted-foreground/70">{s.hint}</p>
          </div>
        ))}
      </div>

      <section className={`${card} mt-4`}>
        <h2 className="font-semibold">Mapa muscular</h2>
        <div className="mt-3">
          <BodyMap stats={byMuscle} selected={selected} onSelect={toggleSelected} />
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-foreground/80">
          {muscles.levels.map((l) => (
            <span key={l.key} className="flex items-center gap-1.5">
              <i className="inline-block size-3 rounded-full" style={{ background: LEVEL_COLORS[l.key] }} />
              {l.name}
              {l.min > 0 && <span className="text-muted-foreground/70">{l.min}+</span>}
            </span>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground/70">
          Puntos = series efectivas: 1 por músculo principal y 0,5 por secundario.
        </p>

        <div className="mt-4 rounded-lg bg-muted p-3 text-sm">
          {sel ? (
            <>
              <p>
                <button
                  onClick={() => setSelected(null)}
                  aria-label="Quitar selección"
                  className="float-right text-muted-foreground/70 hover:text-foreground"
                >
                  ✕
                </button>
                <b>{MUSCLE_LABELS[sel.muscle]}</b>{' '}
                <span
                  className="ml-1 rounded-full px-2 py-0.5 text-xs font-semibold text-background"
                  style={{ background: LEVEL_COLORS[sel.key] }}
                >
                  {sel.name}
                </span>
              </p>
              <p className="text-muted-foreground">
                {fmt(sel.points)} pts ·{' '}
                {sel.nextLevel ? `faltan ${fmt(sel.pointsToNext)} para ${sel.nextLevel}` : 'nivel máximo'}
              </p>
              {contributions.length > 0 ? (
                <ul className="mt-2 space-y-0.5">
                  {contributions.map(([name, pts]) => (
                    <li key={name}>
                      {name} <span className="text-muted-foreground/70">· {fmt(pts)} pts</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-muted-foreground/70">Aún sin ejercicios para este músculo.</p>
              )}
            </>
          ) : (
            <p className="text-muted-foreground">Toca un músculo para ver su detalle.</p>
          )}
        </div>
      </section>

      <section className={`${card} mt-4`}>
        <h2 className="font-semibold">Nivel por músculo</h2>
        <ul className="mt-2">
          {muscles.muscles.map((s) => (
            <li key={s.muscle}>
              <button
                onClick={() => toggleSelected(s.muscle)}
                className="grid w-full grid-cols-[14px_1fr_auto] items-center gap-x-2 gap-y-1 border-b border-border py-2 text-left text-sm"
              >
                <i className="size-3 rounded-full" style={{ background: LEVEL_COLORS[s.key] }} />
                <b>{MUSCLE_LABELS[s.muscle]}</b>
                <span className="text-muted-foreground">
                  {s.name} · {fmt(s.points)} pts
                </span>
                <span className="col-span-3 h-1.5 overflow-hidden rounded bg-accent">
                  <span
                    className="block h-full"
                    style={{ width: `${s.progress * 100}%`, background: LEVEL_COLORS[s.key] }}
                  />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${card} mt-4`}>
        <h2 className="font-semibold">Series por semana</h2>
        <div className="mt-3 flex h-32 items-end gap-2">
          {overview.weeklySets.map((w) => (
            <div
              key={w.weekStart}
              className="flex flex-1 flex-col items-center justify-end text-xs text-muted-foreground/70"
            >
              <span>{w.sets}</span>
              <div
                className="w-full rounded-t bg-level-2"
                style={{ height: `${(w.sets / maxWeek) * 80}px`, minHeight: 2 }}
              />
              <span className="mt-1">{shortDate(w.weekStart)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className={`${card} mt-4`}>
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Últimos registros</h2>
          <Link href="/historial" className="text-sm text-primary hover:underline">
            Ver todo
          </Link>
        </div>
        {entries.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground/70">Sin registros todavía.</p>
        ) : (
          <ul className="mt-2">
            {entries.slice(0, 5).map((e) => (
              <li key={e.id} className="border-b border-border py-2 text-sm last:border-0">
                <b>{e.exerciseName}</b>
                <p className="text-muted-foreground">
                  {shortDate(e.date)} · {e.sets}×{e.reps} · {formatWeight(e)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}