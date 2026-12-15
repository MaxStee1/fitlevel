import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Muscle, MuscleRole } from '../generated/prisma/enums.js';
import { CreateExerciseDto } from './training.dto';

type ExerciseRow = {
  id: string;
  name: string;
  perSideDefault: boolean;
  ownerId: string | null;
  muscles: { muscle: Muscle; role: MuscleRole }[];
};

@Injectable()
export class ExercisesService {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(e: ExerciseRow) {
    return {
      id: e.id,
      name: e.name,
      perSideDefault: e.perSideDefault,
      custom: e.ownerId !== null,
      primary: e.muscles
        .filter((m) => m.role === 'PRIMARY')
        .map((m) => m.muscle),
      secondary: e.muscles
        .filter((m) => m.role === 'SECONDARY')
        .map((m) => m.muscle),
    };
  }

  async list(userId: string) {
    const rows = await this.prisma.exercise.findMany({
      where: { OR: [{ ownerId: null }, { ownerId: userId }] },
      include: { muscles: true },
      orderBy: { name: 'asc' },
    });
    return rows.map((r) => this.toDto(r));
  }

  async create(userId: string, dto: CreateExerciseDto) {
    const secondary = dto.secondary ?? [];
    if (secondary.some((m) => dto.primary.includes(m))) {
      throw new BadRequestException(
        'Un músculo no puede ser principal y secundario a la vez',
      );
    }
    const dup = await this.prisma.exercise.findFirst({
      where: {
        name: { equals: dto.name, mode: 'insensitive' },
        OR: [{ ownerId: null }, { ownerId: userId }],
      },
      select: { id: true },
    });
    if (dup)
      throw new ConflictException('Ya existe un ejercicio con ese nombre');

    const row = await this.prisma.exercise.create({
      data: {
        name: dto.name,
        perSideDefault: dto.perSideDefault ?? false,
        ownerId: userId,
        muscles: {
          create: [
            ...dto.primary.map((muscle) => ({
              muscle,
              role: 'PRIMARY' as const,
            })),
            ...secondary.map((muscle) => ({
              muscle,
              role: 'SECONDARY' as const,
            })),
          ],
        },
      },
      include: { muscles: true },
    });
    return this.toDto(row);
  }
}
