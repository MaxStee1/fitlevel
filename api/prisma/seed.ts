import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import type { Muscle } from '../src/generated/prisma/client.js';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

// [nombre, músculos principales, músculos secundarios, peso por brazo por defecto]
const CATALOG: [string, Muscle[], Muscle[], boolean][] = [
  ['Curl de bíceps', ['BICEPS'], ['ANTEBRAZO'], true],
  ['Curl martillo', ['BICEPS', 'ANTEBRAZO'], [], true],
  ['Press de pecho con mancuernas', ['PECHO'], ['TRICEPS', 'HOMBROS'], true],
  ['Aperturas con mancuernas', ['PECHO'], ['HOMBROS'], true],
  ['Flexiones', ['PECHO'], ['TRICEPS', 'HOMBROS', 'ABDOMEN'], false],
  ['Flexiones con rodillas apoyadas', ['PECHO'], ['TRICEPS', 'HOMBROS'], false],
  ['Press de pecho con mancuernas juntas (squeeze)', ['PECHO'], ['TRICEPS', 'HOMBROS'], true],
  ['Press de hombros', ['HOMBROS'], ['TRICEPS'], true],
  ['Elevaciones laterales', ['HOMBROS'], ['TRAPECIO'], true],
  ['Elevaciones frontales', ['HOMBROS'], ['PECHO'], false],
  ['Aperturas posteriores (pájaros)', ['HOMBROS', 'TRAPECIO'], ['DORSAL'], true],
  ['Remo unilateral con mancuerna', ['DORSAL'], ['BICEPS', 'TRAPECIO', 'LUMBAR'], true],
  ['Pullover con mancuerna', ['DORSAL'], ['PECHO', 'TRICEPS'], false],
  ['Extensión de tríceps sobre la cabeza', ['TRICEPS'], [], false],
  ['Extensión de tríceps acostado', ['TRICEPS'], [], true],
  ['Fondos en silla', ['TRICEPS'], ['PECHO', 'HOMBROS'], false],
  ['Sentadilla', ['CUADRICEPS', 'GLUTEOS'], ['ISQUIOS', 'ABDOMEN', 'LUMBAR'], false],
  ['Sentadilla goblet', ['CUADRICEPS', 'GLUTEOS'], ['ISQUIOS', 'ABDOMEN', 'LUMBAR'], false],
  ['Zancadas', ['CUADRICEPS', 'GLUTEOS'], ['ISQUIOS', 'GEMELOS'], true],
  ['Zancada hacia atrás', ['CUADRICEPS', 'GLUTEOS'], ['ISQUIOS', 'GEMELOS'], true],
  ['Zancadas caminando', ['CUADRICEPS', 'GLUTEOS'], ['ISQUIOS', 'GEMELOS'], true],
  ['Peso muerto rumano', ['ISQUIOS', 'GLUTEOS'], ['LUMBAR', 'ANTEBRAZO'], true],
  ['Puente de glúteos', ['GLUTEOS'], ['ISQUIOS'], false],
  ['Elevación de pantorrillas', ['GEMELOS'], [], false],
  ['Crunch abdominal', ['ABDOMEN'], [], false],
  ['Crunch inverso', ['ABDOMEN'], [], false],
  ['Crunch bicicleta', ['ABDOMEN'], [], false],
  ['Dead bug', ['ABDOMEN'], [], false],
  ['Elevación de piernas', ['ABDOMEN'], ['CUADRICEPS'], false],
  ['Plancha (segundos)', ['ABDOMEN'], ['HOMBROS', 'LUMBAR'], false],
  ['Encogimientos de hombros', ['TRAPECIO'], ['ANTEBRAZO'], true],
  ['Superman', ['LUMBAR'], ['GLUTEOS'], false],
  ['Elevación lateral de pierna acostado', ['GLUTEOS'], [], false],
  ['Caminata lateral con banda elástica', ['GLUTEOS'], [], false],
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
