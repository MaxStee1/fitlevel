'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { api, ApiError } from '@/lib/api';
import { MUSCLE_LABELS } from '@/lib/types';
import type { Exercise, Muscle } from '@/lib/types';

const MUSCLES = Object.keys(MUSCLE_LABELS) as Muscle[];
const field =
  'mt-1 w-full rounded-lg border border-input bg-card px-3 py-2 outline-none focus:border-primary';

export function NewExerciseForm({
  onCreated,
  onCancel,
}: {
  onCreated: (exercise: Exercise) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState('');
  const [perSide, setPerSide] = useState(false);
  const [primary, setPrimary] = useState<Muscle[]>([]);
  const [secondary, setSecondary] = useState<Muscle[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function toggle(m: Muscle, role: 'primary' | 'secondary') {
    const without = (l: Muscle[]) => l.filter((x) => x !== m);
    if (role === 'primary') {
      const add = !primary.includes(m);
      setPrimary(add ? [...primary, m] : without(primary));
      if (add) setSecondary(without(secondary));
    } else {
      const add = !secondary.includes(m);
      setSecondary(add ? [...secondary, m] : without(secondary));
      if (add) setPrimary(without(primary));
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (primary.length === 0) {
      setError('Elige al menos un músculo principal');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const created = await api<Exercise>('/exercises', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), perSideDefault: perSide, primary, secondary }),
      });
      onCreated(created);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo crear el ejercicio');
    } finally {
      setBusy(false);
    }
  }

  const chips = (list: Muscle[], role: 'primary' | 'secondary') => (
    <div className="mt-2 flex flex-wrap gap-2">
      {MUSCLES.map((m) => (
        <button
          key={m}
          type="button"
          aria-pressed={list.includes(m)}
          onClick={() => toggle(m, role)}
          className={`rounded-full border px-3 py-1 text-sm ${
            list.includes(m)
              ? 'border-primary bg-primary/15 text-primary'
              : 'border-input text-foreground/80 hover:bg-muted'
          }`}
        >
          {MUSCLE_LABELS[m]}
        </button>
      ))}
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border border-border bg-card p-4">
      <h2 className="font-semibold">Nuevo ejercicio</h2>
      <label className="block text-sm text-muted-foreground">
        Nombre
        <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2}
          maxLength={60} className={field} />
      </label>
      <label className="flex items-center gap-2 text-sm text-foreground/80">
        <input type="checkbox" checked={perSide} onChange={(e) => setPerSide(e.target.checked)} />
        Suelo anotar el peso por brazo / mancuerna
      </label>
      <div>
        <p className="text-sm text-muted-foreground">Músculos principales</p>
        {chips(primary, 'primary')}
      </div>
      <div>
        <p className="text-sm text-muted-foreground">Músculos secundarios (opcional)</p>
        {chips(secondary, 'secondary')}
      </div>
      {error && (
        <p role="alert" className="rounded-lg bg-destructive/15 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          disabled={busy}
          className="flex-1 rounded-lg bg-primary text-primary-foreground py-2.5 font-semibold hover:bg-primary/90 disabled:opacity-60"
        >
          {busy ? 'Creando…' : 'Crear ejercicio'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-input px-4 py-2.5 hover:bg-muted"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}