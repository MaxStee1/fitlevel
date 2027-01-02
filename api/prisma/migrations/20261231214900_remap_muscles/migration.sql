-- Reasigna los músculos en desuso a los nuevos.
-- Los ejercicios del catálogo se reescriben después con el seed.
UPDATE "ExerciseMuscle" SET "muscle" = 'DELTOIDE_LATERAL' WHERE "muscle" = 'HOMBROS';
UPDATE "ExerciseMuscle" SET "muscle" = 'ANTEBRAZO_INTERNO' WHERE "muscle" = 'ANTEBRAZO';