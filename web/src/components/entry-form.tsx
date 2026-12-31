'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from '@/components/ui/native-select';
import { api, ApiError } from '@/lib/api';
import { MUSCLE_LABELS } from '@/lib/types';
import type { Entry, Exercise } from '@/lib/types';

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

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="date">Fecha</Label>
          <Input id="date" name="date" type="date" required defaultValue={entry?.date ?? today()} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="exercise">Ejercicio</Label>
          <NativeSelect
            id="exercise"
            value={exerciseId}
            onChange={(e) => pickExercise(e.target.value)}
          >
            {own.length > 0 && (
              <NativeSelectOptGroup label="Mis ejercicios">
                {own.map((x) => (
                  <NativeSelectOption key={x.id} value={x.id}>
                    {x.name}
                  </NativeSelectOption>
                ))}
              </NativeSelectOptGroup>
            )}
            <NativeSelectOptGroup label="Catálogo">
              {catalog.map((x) => (
                <NativeSelectOption key={x.id} value={x.id}>
                  {x.name}
                </NativeSelectOption>
              ))}
            </NativeSelectOptGroup>
          </NativeSelect>
        </div>
      </div>

      {exercise && (
        <p className="text-sm text-muted-foreground">
          Trabaja:{' '}
          <span className="text-foreground">
            {exercise.primary.map((m) => MUSCLE_LABELS[m]).join(', ')}
          </span>
          {exercise.secondary.length > 0 && (
            <> · secundarios: {exercise.secondary.map((m) => MUSCLE_LABELS[m]).join(', ')}</>
          )}
        </p>
      )}

      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-2">
          <Label htmlFor="sets">Series</Label>
          <Input id="sets" name="sets" type="number" inputMode="numeric" min={1} max={50} required
            defaultValue={entry?.sets ?? 3} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="reps">Reps</Label>
          <Input id="reps" name="reps" type="number" inputMode="numeric" min={1} max={3600} required
            defaultValue={entry?.reps ?? 10} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="weightKg">Peso (kg)</Label>
          <Input id="weightKg" name="weightKg" type="number" inputMode="decimal" min={0} max={1000}
            step={0.5} defaultValue={entry?.weightKg ?? 0} />
        </div>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">El peso que ingresas es…</legend>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: true, text: 'Por brazo / mancuerna' },
            { value: false, text: 'Total' },
          ].map((o) => (
            <Button
              key={String(o.value)}
              type="button"
              variant={perSide === o.value ? 'default' : 'outline'}
              aria-pressed={perSide === o.value}
              onClick={() => setPerSide(o.value)}
            >
              {o.text}
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground/70">
          Con “por brazo” el volumen cuenta ×2. Pon 0 kg si no usas peso.
        </p>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="note">Nota (opcional)</Label>
        <Input id="note" name="note" maxLength={200} defaultValue={entry?.note ?? ''} />
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/15 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" size="lg" className="flex-1" disabled={busy || !exerciseId}>
          {busy ? 'Guardando…' : entry ? 'Guardar cambios' : 'Guardar ejercicio'}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" size="lg" onClick={onCancel}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}