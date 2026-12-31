-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Muscle" ADD VALUE 'DELTOIDE_FRONTAL';
ALTER TYPE "Muscle" ADD VALUE 'DELTOIDE_LATERAL';
ALTER TYPE "Muscle" ADD VALUE 'DELTOIDE_POSTERIOR';
ALTER TYPE "Muscle" ADD VALUE 'ANTEBRAZO_INTERNO';
ALTER TYPE "Muscle" ADD VALUE 'ANTEBRAZO_EXTERNO';
ALTER TYPE "Muscle" ADD VALUE 'ESPALDA_MEDIA';
ALTER TYPE "Muscle" ADD VALUE 'OBLICUOS';
ALTER TYPE "Muscle" ADD VALUE 'ADUCTORES';
ALTER TYPE "Muscle" ADD VALUE 'GLUTEO_MEDIO';
ALTER TYPE "Muscle" ADD VALUE 'TIBIAL';
