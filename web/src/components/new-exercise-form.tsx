'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api, ApiError } from '@/lib/api';
import { MUSCLE_LABELS } from '@/lib/types';
import type { Exercise, Muscle } from '@/lib/types';

const MUSCLES = Object.keys(MUSCLE_LABELS) as Muscle[];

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
        <Button
          key={m}
          type="button"
          size="sm"
          variant={list.includes(m) ? 'default' : 'outline'}
          aria-pressed={list.includes(m)}
          onClick={() => toggle(m, role)}
        >
          {MUSCLE_LABELS[m]}
        </Button>
      ))}
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-2xl border border-border bg-card p-4">
      <h2 className="text-2xl font-semibold uppercase">Nuevo ejercicio</h2>

      <div className="space-y-2">
        <Label htmlFor="exercise-name">Nombre</Label>
        <Input
          id="exercise-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          minLength={2}
          maxLength={60}
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={perSide}
          onChange={(e) => setPerSide(e.target.checked)}
          className="size-4 accent-primary"
        />
        Suelo anotar el peso por brazo / mancuerna
      </label>

      <div>
        <p className="text-sm font-medium">Músculos principales</p>
        {chips(primary, 'primary')}
      </div>
      <div>
        <p className="text-sm font-medium">Músculos secundarios (opcional)</p>
        {chips(secondary, 'secondary')}
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/15 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" size="lg" className="flex-1" disabled={busy}>
          {busy ? 'Creando…' : 'Crear ejercicio'}
        </Button>
        <Button type="button" variant="outline" size="lg" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}