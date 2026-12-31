'use client';

import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { EntryForm } from '@/components/entry-form';
import { LevelUpBanner } from '@/components/level-up-banner';
import type { LevelUp } from '@/components/level-up-banner';
import { NewExerciseForm } from '@/components/new-exercise-form';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { MUSCLE_LABELS, formatWeight } from '@/lib/types';
import type { Entry, Exercise, Muscle, MusclesResponse } from '@/lib/types';

type LevelMap = Partial<Record<Muscle, number>>;

const todayStr = () => new Date().toLocaleDateString('sv');
const toLevels = (r: MusclesResponse): LevelMap =>
  Object.fromEntries(r.muscles.map((m) => [m.muscle, m.level]));

export default function RegistrarPage() {
  const [exercises, setExercises] = useState<Exercise[] | null>(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState<Entry | null>(null);
  const [creating, setCreating] = useState(false);
  const [selectedId, setSelectedId] = useState<string | undefined>();
  const [levels, setLevels] = useState<LevelMap | null>(null);
  const [ups, setUps] = useState<LevelUp[]>([]);

  useEffect(() => {
    api<Exercise[]>('/exercises')
      .then(setExercises)
      .catch(() => setError('No se pudo cargar el catálogo de ejercicios'));
    api<MusclesResponse>(`/stats/muscles?today=${todayStr()}`)
      .then((r) => setLevels(toLevels(r)))
      .catch(() => {});
  }, []);

  async function handleSaved(entry: Entry) {
    setSaved(entry);
    setUps([]);
    try {
      const r = await api<MusclesResponse>(`/stats/muscles?today=${todayStr()}`);
      if (levels) {
        setUps(
          r.muscles
            .filter((m) => m.level > (levels[m.muscle] ?? 0))
            .map((m) => ({ muscle: m.muscle, name: m.name, key: m.key })),
        );
      }
      setLevels(toLevels(r));
    } catch {
      // El registro ya quedó guardado; solo se omite el aviso de nivel
    }
  }

  if (error) return <p className="text-destructive">{error}</p>;
  if (!exercises) return <p className="text-muted-foreground">Cargando…</p>;

  const savedEx = saved ? exercises.find((x) => x.id === saved.exerciseId) : null;

  return (
    <>
      <h1 className="text-3xl font-semibold uppercase">Registrar ejercicio</h1>

      {saved && (
        <p role="status" className="mt-4 rounded-lg bg-primary/15 px-3 py-2 text-sm text-primary">
          ✅ Guardado: {saved.exerciseName} · {saved.sets}×{saved.reps} · {formatWeight(saved)}
          {savedEx && <> · {savedEx.primary.map((m) => MUSCLE_LABELS[m]).join(', ')}</>}
        </p>
      )}

      <LevelUpBanner ups={ups} />

      <div className="mt-6">
        <EntryForm
          key={selectedId ?? 'base'}
          exercises={exercises}
          initialExerciseId={selectedId}
          onSaved={handleSaved}
        />
      </div>

      <div className="mt-8">
        {creating ? (
          <NewExerciseForm
            onCancel={() => setCreating(false)}
            onCreated={(ex) => {
              setExercises((prev) => [...(prev ?? []), ex].sort((a, b) => a.name.localeCompare(b.name)));
              setSelectedId(ex.id);
              setCreating(false);
              setSaved(null);
              setUps([]);
            }}
          />
        ) : (
          <Button
            variant="outline"
            size="lg"
            className="w-full border-dashed"
            onClick={() => setCreating(true)}
          >
            <Plus /> Crear un ejercicio propio
          </Button>
        )}
      </div>
    </>
  );
}