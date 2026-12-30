'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { LineChart } from '@/components/line-chart';
import { api } from '@/lib/api';
import { fmt, shortDate } from '@/lib/types';
import type { ExerciseDay, ExerciseStat } from '@/lib/types';
import { MusclesTab } from '@/components/muscles-tab';

type Metric = 'weight' | 'reps' | 'volume';
const LABEL: Record<Metric, string> = { weight: 'Peso', reps: 'Repeticiones', volume: 'Volumen' };
const UNIT: Record<Metric, string> = { weight: 'kg', reps: 'reps', volume: 'kg' };
const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function ExerciseCard({ s }: { s: ExerciseStat }) {
  const weighted = s.bestWeightKg > 0;
  const metrics: Metric[] = weighted ? ['weight', 'reps', 'volume'] : ['reps'];
  const [metric, setMetric] = useState<Metric>(weighted ? 'weight' : 'reps');
  const [open, setOpen] = useState(false);

  const pick = (d: ExerciseDay) =>
    metric === 'weight' ? d.weightKg : metric === 'reps' ? d.reps : d.volumeKg;
  const points = s.history.map((d) => ({ date: d.date, value: pick(d) }));
  const unit = UNIT[metric];
  const delta = points.length > 1 ? points[points.length - 1].value - points[0].value : 0;

  const best = weighted ? `${fmt(s.bestWeightKg)} kg${s.perSide ? ' c/u' : ''}` : `${s.bestReps} reps`;
  const badge =
    points.length < 2
      ? 'Primer registro'
      : delta === 0
        ? 'Sin cambio'
        : `${delta > 0 ? '▲ +' : '▼ −'}${fmt(Math.abs(delta))} ${unit} desde ${shortDate(points[0].date)}`;
  const badgeColor = delta > 0 ? 'text-primary' : delta < 0 ? 'text-gold' : 'text-muted-foreground/70';

  const facts = [
    { label: 'Mejor peso', value: weighted ? `${fmt(s.bestWeightKg)} kg${s.perSide ? ' c/u' : ''}` : '—' },
    { label: 'Mejor repetición', value: `${s.bestReps} reps` },
    { label: 'Mejor volumen', value: weighted ? `${s.bestVolumeKg.toLocaleString('es-CL')} kg` : '—' },
    { label: 'Última vez', value: shortDate(s.lastDate) },
  ];

  return (
    <li className="rounded-xl border border-border bg-card">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-start justify-between gap-3 p-4 text-left"
      >
        <div>
          <p className="font-medium">{s.name}</p>
          <p className="text-sm text-muted-foreground">
            {s.sessions} {s.sessions === 1 ? 'sesión' : 'sesiones'} · {s.totalSets} series
          </p>
        </div>
        <div className="text-right">
          <p className="font-semibold">{best}</p>
          <p className={`text-xs ${badgeColor}`}>{badge}</p>
        </div>
      </button>

      {open && (
        <div className="border-t border-border p-4">
          {metrics.length > 1 && (
            <div className="mb-3 flex gap-2">
              {metrics.map((m) => (
                <button
                  key={m}
                  aria-pressed={metric === m}
                  onClick={() => setMetric(m)}
                  className={`rounded-full border px-3 py-1 text-sm ${
                    metric === m
                      ? 'border-primary bg-primary/15 text-primary'
                      : 'border-input text-foreground/80 hover:bg-muted'
                  }`}
                >
                  {LABEL[m]}
                </button>
              ))}
            </div>
          )}
          <LineChart points={points} unit={unit} />
          {points.length < 2 && (
            <p className="mt-1 text-xs text-muted-foreground/70">
              Registra este ejercicio otro día para ver su evolución.
            </p>
          )}
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="text-xs text-muted-foreground/70">{f.label}</dt>
                <dd className="font-medium">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </li>
  );
}

function ExercisesTab() {
  const [stats, setStats] = useState<ExerciseStat[] | null>(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => {
    api<ExerciseStat[]>('/stats/exercises')
      .then(setStats)
      .catch(() => setError('No se pudo cargar tu progreso'));
  }, []);

  const visible = useMemo(
    () => (stats ?? []).filter((s) => norm(s.name).includes(norm(q.trim()))),
    [stats, q],
  );

  if (error) return <p className="text-destructive">{error}</p>;
  if (!stats) return <p className="text-muted-foreground">Cargando…</p>;

  return (
    <>
      {stats.length === 0 ? (
        <p className="mt-4 text-muted-foreground">
          Aún no hay datos.{' '}
          <Link href="/registrar" className="text-primary hover:underline">
            Registra tu primer ejercicio
          </Link>
          .
        </p>
      ) : (
        <>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar ejercicio…"
            aria-label="Buscar ejercicio"
            className="mt-4 w-full rounded-lg border border-input bg-card px-3 py-2 outline-none focus:border-primary"
          />
          {visible.length === 0 ? (
            <p className="mt-4 text-muted-foreground/70">Ningún ejercicio coincide con la búsqueda.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {visible.map((s) => (
                <ExerciseCard key={s.exerciseId} s={s} />
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}

export default function ProgresoPage() {
  const [tab, setTab] = useState<'ejercicios' | 'musculos'>('ejercicios');

  return (
    <>
      <h1 className="text-3xl font-semibold uppercase">Progreso</h1>
      <div role="tablist" className="mt-4 grid grid-cols-2 gap-1 rounded-lg bg-card p-1">
        {(['ejercicios', 'musculos'] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-md py-2 text-sm font-medium ${
              tab === t ? 'bg-accent text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {t === 'ejercicios' ? 'Ejercicios' : 'Músculos'}
          </button>
        ))}
      </div>
      <div>{tab === 'ejercicios' ? <ExercisesTab /> : <MusclesTab />}</div>
    </>
  );
}