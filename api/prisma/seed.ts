import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import type { Muscle } from '../src/generated/prisma/client.js';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const SQUAT: [Muscle[], Muscle[]] = [
  ['CUADRICEPS', 'GLUTEOS'],
  ['ISQUIOS', 'ADUCTORES', 'ABDOMEN', 'LUMBAR'],
];
const LUNGE: [Muscle[], Muscle[]] = [
  ['CUADRICEPS', 'GLUTEOS'],
  ['ISQUIOS', 'GEMELOS', 'GLUTEO_MEDIO'],
];

// [nombre, músculos principales, músculos secundarios, peso por brazo por defecto]
const CATALOG: [string, Muscle[], Muscle[], boolean][] = [
  // Brazos
  ['Curl de bíceps', ['BICEPS'], ['ANTEBRAZO_INTERNO'], true],
  ['Curl martillo', ['BICEPS', 'ANTEBRAZO_EXTERNO'], [], true],
  ['Curl de muñeca', ['ANTEBRAZO_INTERNO'], [], true],
  ['Curl de muñeca inverso', ['ANTEBRAZO_EXTERNO'], [], true],
  ['Extensión de tríceps sobre la cabeza', ['TRICEPS'], [], false],
  ['Extensión de tríceps acostado', ['TRICEPS'], [], true],
  ['Fondos en silla', ['TRICEPS'], ['PECHO', 'DELTOIDE_FRONTAL'], false],
  // Pecho
  [
    'Press de pecho con mancuernas',
    ['PECHO'],
    ['TRICEPS', 'DELTOIDE_FRONTAL'],
    true,
  ],
  [
    'Press de pecho con mancuernas juntas (squeeze)',
    ['PECHO'],
    ['TRICEPS', 'DELTOIDE_FRONTAL'],
    true,
  ],
  ['Aperturas con mancuernas', ['PECHO'], ['DELTOIDE_FRONTAL'], true],
  ['Flexiones', ['PECHO'], ['TRICEPS', 'DELTOIDE_FRONTAL', 'ABDOMEN'], false],
  [
    'Flexiones con rodillas apoyadas',
    ['PECHO'],
    ['TRICEPS', 'DELTOIDE_FRONTAL'],
    false,
  ],
  // Hombros y trapecio
  [
    'Press de hombros',
    ['DELTOIDE_FRONTAL', 'DELTOIDE_LATERAL'],
    ['TRICEPS'],
    true,
  ],
  ['Elevaciones laterales', ['DELTOIDE_LATERAL'], ['TRAPECIO'], true],
  ['Elevaciones frontales', ['DELTOIDE_FRONTAL'], ['PECHO'], false],
  [
    'Aperturas posteriores (pájaros)',
    ['DELTOIDE_POSTERIOR'],
    ['ESPALDA_MEDIA', 'TRAPECIO'],
    true,
  ],
  ['Encogimientos de hombros', ['TRAPECIO'], ['ANTEBRAZO_INTERNO'], true],
  // Espalda
  [
    'Remo unilateral con mancuerna',
    ['DORSAL', 'ESPALDA_MEDIA'],
    ['BICEPS', 'TRAPECIO', 'LUMBAR'],
    true,
  ],
  [
    'Remo inclinado con dos mancuernas',
    ['DORSAL', 'ESPALDA_MEDIA'],
    ['BICEPS', 'DELTOIDE_POSTERIOR', 'LUMBAR'],
    true,
  ],
  ['Pullover con mancuerna', ['DORSAL'], ['PECHO', 'TRICEPS'], false],
  ['Superman', ['LUMBAR'], ['GLUTEOS'], false],
  // Abdomen
  ['Crunch abdominal', ['ABDOMEN'], [], false],
  ['Crunch inverso', ['ABDOMEN'], [], false],
  ['Crunch bicicleta', ['ABDOMEN', 'OBLICUOS'], [], false],
  ['Giro ruso', ['OBLICUOS'], ['ABDOMEN'], false],
  ['Dead bug', ['ABDOMEN'], [], false],
  ['Elevación de piernas', ['ABDOMEN'], ['CUADRICEPS'], false],
  [
    'Plancha (segundos)',
    ['ABDOMEN'],
    ['DELTOIDE_FRONTAL', 'LUMBAR', 'OBLICUOS'],
    false,
  ],
  [
    'Plancha lateral (segundos)',
    ['OBLICUOS'],
    ['GLUTEO_MEDIO', 'ABDOMEN'],
    false,
  ],
  // Piernas y glúteos
  ['Sentadilla', ...SQUAT, false],
  ['Sentadilla goblet', ...SQUAT, false],
  [
    'Sentadilla sumo',
    ['ADUCTORES', 'GLUTEOS', 'CUADRICEPS'],
    ['ISQUIOS'],
    false,
  ],
  ['Zancadas', ...LUNGE, true],
  ['Zancada hacia atrás', ...LUNGE, true],
  ['Zancadas caminando', ...LUNGE, true],
  [
    'Peso muerto rumano',
    ['ISQUIOS', 'GLUTEOS'],
    ['LUMBAR', 'ANTEBRAZO_INTERNO'],
    true,
  ],
  ['Puente de glúteos', ['GLUTEOS'], ['ISQUIOS'], false],
  ['Elevación lateral de pierna acostado', ['GLUTEO_MEDIO'], [], false],
  ['Caminata lateral con banda elástica', ['GLUTEO_MEDIO'], [], false],
  ['Elevación de pantorrillas', ['GEMELOS'], [], false],
  ['Elevación de puntas de pie (tibial)', ['TIBIAL'], [], false],
];

async function main() {
  for (const [name, primary, secondary, perSideDefault] of CATALOG) {
    const muscles = [
      ...primary.map((muscle) => ({ muscle, role: 'PRIMARY' as const })),
      ...secondary.map((muscle) => ({ muscle, role: 'SECONDARY' as const })),
    ];
    const existing = await prisma.exercise.findFirst({
      where: { name, ownerId: null },
    });
    if (existing) {
      await prisma.exercise.update({
        where: { id: existing.id },
        data: { perSideDefault, muscles: { deleteMany: {}, create: muscles } },
      });
    } else {
      await prisma.exercise.create({
        data: { name, perSideDefault, muscles: { create: muscles } },
      });
    }
  }
  console.log(`Catálogo listo: ${CATALOG.length} ejercicios`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
