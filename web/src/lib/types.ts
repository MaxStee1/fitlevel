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

export const LEVEL_COLORS: Record<string, string> = {
  gris: '#9ca3af',
  verde: '#84cc16',
  azul: '#3b82f6',
  morado: '#8b5cf6',
  dorado: '#f5b301',
  esmeralda: '#00b37e',
};

export type Level = { index: number; key: string; name: string; min: number };

export type MuscleStat = {
  muscle: Muscle;
  points: number;
  level: number;
  key: string;
  name: string;
  nextLevel: string | null;
  pointsToNext: number;
  progress: number;
};

export type MusclesResponse = { levels: Level[]; muscles: MuscleStat[] };

export type Overview = {
  totals: { days: number; sets: number; volumeKg: number };
  thisWeekDays: number;
  weeklySets: { weekStart: string; sets: number }[];
};

export const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));