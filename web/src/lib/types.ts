export const MUSCLE_LABELS = {
  PECHO: 'Pecho',
  HOMBROS: 'Hombros',
  BICEPS: 'Bíceps',
  TRICEPS: 'Tríceps',
  ANTEBRAZO: 'Antebrazos',
  TRAPECIO: 'Trapecio',
  DORSAL: 'Dorsales',
  LUMBAR: 'Lumbar',
  ABDOMEN: 'Abdomen',
  GLUTEOS: 'Glúteos',
  CUADRICEPS: 'Cuádriceps',
  ISQUIOS: 'Isquiotibiales',
  GEMELOS: 'Gemelos',
} as const;

export type Muscle = keyof typeof MUSCLE_LABELS;

export type Exercise = {
  id: string;
  name: string;
  perSideDefault: boolean;
  custom: boolean;
  primary: Muscle[];
  secondary: Muscle[];
};

export type Entry = {
  id: string;
  exerciseId: string;
  exerciseName: string;
  date: string;
  sets: number;
  reps: number;
  weightKg: number;
  perSide: boolean;
  note: string | null;
};

export const formatWeight = (e: Pick<Entry, 'weightKg' | 'perSide'>) =>
  e.weightKg ? `${e.weightKg} kg${e.perSide ? ' c/u' : ''}` : 'sin peso';