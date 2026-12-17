'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { EntryForm } from '@/components/entry-form';
import { api } from '@/lib/api';
import { formatWeight } from '@/lib/types';
import type { Entry, Exercise } from '@/lib/types';

const dayLabel = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('es-CL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

export default function HistorialPage() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api<Entry[]>('/entries'), api<Exercise[]>('/exercises')])
      .then(([e, x]) => {
        setEntries(e);
        setExercises(x);
      })
      .catch(() => setError('No se pudo cargar tu historial'));
  }, []);

  async function remove(entry: Entry) {
    if (!window.confirm(`¿Eliminar ${entry.exerciseName} del ${entry.date}?`)) return;
    try {
      await api(`/entries/${entry.id}`, { method: 'DELETE' });
      setEntries((prev) => (prev ?? []).filter((x) => x.id !== entry.id));
    } catch {
      setError('No se pudo eliminar el registro');
    }
  }

  if (error && !entries) return <p className="text-red-300">{error}</p>;
  if (!entries) return <p className="text-zinc-400">Cargando…</p>;

  const visible = entries.filter((e) => !filter || e.exerciseId === filter);
  const groups = visible.reduce<Record<string, Entry[]>>((acc, e) => {
    (acc[e.date] ||= []).push(e);
    return acc;
  }, {});
  const dates = Object.keys(groups).sort().reverse();
  const used = exercises.filter((x) => entries.some((e) => e.exerciseId === x.id));

  return (
    <>
      <h1 className="text-2xl font-bold">Historial</h1>

      {error && <p className="mt-3 rounded-lg bg-red-950 px-3 py-2 text-sm text-red-300">{error}</p>}

      {entries.length === 0 ? (
        <p className="mt-4 text-zinc-400">
          Aún no tienes registros.{' '}
          <Link href="/registrar" className="text-emerald-400 hover:underline">
            Registra tu primer ejercicio
          </Link>
          .
        </p>
      ) : (
        <>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="mt-4 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2"
            aria-label="Filtrar por ejercicio"
          >
            <option value="">Todos los ejercicios</option>
            {used.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>

          <div className="mt-6 space-y-6">
            {dates.map((d) => (
              <section key={d}>
                <h2 className="text-sm font-semibold capitalize text-zinc-400">{dayLabel(d)}</h2>
                <ul className="mt-2 space-y-2">
                  {groups[d].map((e) => (
                    <li key={e.id} className="rounded-xl border border-zinc-800 p-3">
                      {editing === e.id ? (
                        <EntryForm
                          exercises={exercises}
                          entry={e}
                          onCancel={() => setEditing(null)}
                          onSaved={(saved) => {
                            setEntries((prev) =>
                              (prev ?? [])
                                .map((x) => (x.id === saved.id ? saved : x))
                                .sort((a, b) => b.date.localeCompare(a.date)),
                            );
                            setEditing(null);
                          }}
                        />
                      ) : (
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-medium">{e.exerciseName}</p>
                            <p className="text-sm text-zinc-400">
                              {e.sets}×{e.reps} · {formatWeight(e)}
                            </p>
                            {e.note && <p className="mt-1 text-xs text-zinc-500">{e.note}</p>}
                          </div>
                          <div className="flex shrink-0 gap-3 text-sm">
                            <button onClick={() => setEditing(e.id)} className="text-emerald-400 hover:underline">
                              Editar
                            </button>
                            <button onClick={() => remove(e)} className="text-red-400 hover:underline">
                              Eliminar
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}