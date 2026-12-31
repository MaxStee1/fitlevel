import { Muscle } from '../generated/prisma/enums.js';

// Valores que se mantienen en la base solo hasta migrar los datos antiguos
export const DEPRECATED_MUSCLES: Muscle[] = [Muscle.HOMBROS, Muscle.ANTEBRAZO];

export const ACTIVE_MUSCLES: Muscle[] = Object.values(Muscle).filter(
  (m) => !DEPRECATED_MUSCLES.includes(m),
);
