'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { api, ApiError } from '@/lib/api';
import { MUSCLE_LABELS } from '@/lib/types';
import type { Entry, Exercise } from '@/lib/types';

const field =
  'mt-1 w-full rounded-lg border border-input bg-card px-3 py-2 outline-none focus:border-primary';
const today = () => new Date().toLocaleDateString('sv');

type Props = {
  exercises: Exercise[];
  entry?: Entry;
  initialExerciseId?: string;
  onSaved: (entry: Entry) => void;
  onCancel?: () => void;
};

export function EntryForm({ exercises, entry, initialExerciseId, onSaved, onCancel }: Props) {
  const firstId = entry?.exerciseId ?? initialExerciseId ?? exercises[0]?.id ?? '';
  const [exerciseId, setExerciseId] = useState(firstId);
  const [perSide, setPerSide] = useState(
    entry?.perSide ?? exercises.find((x) => x.id === firstId)?.perSideDefault ?? false,
  );
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const exercise = exercises.find((x) => x.id === exerciseId);
  const own = exercises.filter((x) => x.custom);
  const catalog = exercises.filter((x) => !x.custom);

  function pickExercise(id: string) {
    setExerciseId(id);
    const ex = exercises.find((x) => x.id === id);
    if (ex && !entry) setPerSide(ex.perSideDefault);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const body = {
      exerciseId,
      date: String(f.get('date')),
      sets: Number(f.get('sets')),
      reps: Number(f.get('reps')),
      weightKg: Number(f.get('weightKg') || 0),
      perSide,
      note: String(f.get('note') ?? '').trim() || null,
    };
    setError('');
    setBusy(true);
    try {
      const saved = entry
        ? await api<Entry>(`/entries/${entry.id}`, { method: 'PATCH', body: JSON.stringify(body) })
        : await api<Entry>('/entries', { method: 'POST', body: JSON.stringify(body) });
      if (!entry) (form.elements.namedItem('note') as HTMLInputElement).value = '';
      onSaved(saved);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo guardar');
    } finally {
      setBusy(false);
    }
  }

  const label = 'block text-sm text-muted-foreground';

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <label className={`${label} col-span-2 sm:col-span-1`}>
          Fecha
          <input name="date" type="date" required defaultValue={entry?.date ?? today()} className={field} />
        </label>
        <label className={`${label} col-span-2 sm:col-span-1`}>
          Ejercicio
          <select value={exerciseId} onChange={(e) => pickExercise(e.target.value)} className={field}>
            {own.length > 0 && (
              <optgroup label="Mis ejercicios">
                {own.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label="Catálogo">
              {catalog.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
      </div>

      {exercise && (
        <p className="text-xs text-muted-foreground">
          Trabaja:{' '}
          <span className="text-foreground">{exercise.primary.map((m) => MUSCLE_LABELS[m]).join(', ')}</span>
          {exercise.secondary.length > 0 && (
            <> · secundarios: {exercise.secondary.map((m) => MUSCLE_LABELS[m]).join(', ')}</>
          )}
        </p>
      )}

      <div className="grid grid-cols-3 gap-3">
        <label className={label}>
          Series
          <input name="sets" type="number" inputMode="numeric" min={1} max={50} required
            defaultValue={entry?.sets ?? 3} className={field} />
        </label>
        <label className={label}>
          Reps
          <input name="reps" type="number" inputMode="numeric" min={1} max={3600} required
            defaultValue={entry?.reps ?? 10} className={field} />
        </label>
        <label className={label}>
          Peso (kg)
          <input name="weightKg" type="number" inputMode="decimal" min={0} max={1000} step={0.5}
            defaultValue={entry?.weightKg ?? 0} className={field} />
        </label>
      </div>

      <fieldset>
        <legend className="text-sm text-muted-foreground">El peso que ingresas es…</legend>
        <div className="mt-1 grid grid-cols-2 gap-2">
          {[
            { value: true, text: 'Por brazo / mancuerna' },
            { value: false, text: 'Total' },
          ].map((o) => (
            <button
              key={String(o.value)}
              type="button"
              aria-pressed={perSide === o.value}
              onClick={() => setPerSide(o.value)}
              className={`rounded-lg border px-3 py-2 text-sm ${
                perSide === o.value
                  ? 'border-primary bg-primary/15 text-primary'
                  : 'border-input text-foreground/80 hover:bg-muted'
              }`}
            >
              {o.text}
            </button>
          ))}
        </div>
        <p className="mt-1 text-xs text-muted-foreground/70">
          Con “por brazo” el volumen cuenta ×2. Pon 0 kg si no usas peso.
        </p>
      </fieldset>

      <label className={label}>
        Nota (opcional)
        <input name="note" maxLength={200} defaultValue={entry?.note ?? ''} className={field} />
      </label>

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/15 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button
          disabled={busy || !exerciseId}
          className="flex-1 rounded-lg bg-primary text-primary-foreground py-2.5 font-semibold hover:bg-primary/90 disabled:opacity-60"
        >
          {busy ? 'Guardando…' : entry ? 'Guardar cambios' : 'Guardar ejercicio'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-input px-4 py-2.5 hover:bg-muted"
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}