import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEntryDto, ListEntriesDto, UpdateEntryDto } from './training.dto';

const toDate = (s: string) => new Date(`${s}T00:00:00.000Z`);
const include = { exercise: { select: { name: true } } };

type EntryRow = {
  id: string;
  exerciseId: string;
  date: Date;
  sets: number;
  reps: number;
  weightKg: number;
  perSide: boolean;
  note: string | null;
  exercise: { name: string };
};

@Injectable()
export class EntriesService {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(e: EntryRow) {
    return {
      id: e.id,
      exerciseId: e.exerciseId,
      exerciseName: e.exercise.name,
      date: e.date.toISOString().slice(0, 10),
      sets: e.sets,
      reps: e.reps,
      weightKg: e.weightKg,
      perSide: e.perSide,
      note: e.note,
    };
  }

  private async assertExercise(userId: string, exerciseId: string) {
    const ex = await this.prisma.exercise.findFirst({
      where: { id: exerciseId, OR: [{ ownerId: null }, { ownerId: userId }] },
      select: { id: true },
    });
    if (!ex) throw new BadRequestException('Ejercicio no válido');
  }

  async list(userId: string, q: ListEntriesDto) {
    const rows = await this.prisma.workoutEntry.findMany({
      where: {
        userId,
        exerciseId: q.exerciseId,
        date: {
          gte: q.from ? toDate(q.from) : undefined,
          lte: q.to ? toDate(q.to) : undefined,
        },
      },
      include,
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      take: 1000,
    });
    return rows.map((r) => this.toDto(r));
  }

  async get(userId: string, id: string) {
    const row = await this.prisma.workoutEntry.findFirst({
      where: { id, userId },
      include,
    });
    if (!row) throw new NotFoundException();
    return this.toDto(row);
  }

  async create(userId: string, dto: CreateEntryDto) {
    await this.assertExercise(userId, dto.exerciseId);
    const row = await this.prisma.workoutEntry.create({
      data: {
        userId,
        exerciseId: dto.exerciseId,
        date: toDate(dto.date),
        sets: dto.sets,
        reps: dto.reps,
        weightKg: dto.weightKg ?? 0,
        perSide: dto.perSide ?? false,
        note: dto.note?.trim() || null,
      },
      include,
    });
    return this.toDto(row);
  }

  async update(userId: string, id: string, dto: UpdateEntryDto) {
    if (dto.exerciseId) await this.assertExercise(userId, dto.exerciseId);
    const { date, ...rest } = dto;
    const res = await this.prisma.workoutEntry.updateMany({
      where: { id, userId },
      data: { ...rest, ...(date ? { date: toDate(date) } : {}) },
    });
    if (res.count === 0) throw new NotFoundException();
    return this.get(userId, id);
  }

  async remove(userId: string, id: string) {
    const res = await this.prisma.workoutEntry.deleteMany({
      where: { id, userId },
    });
    if (res.count === 0) throw new NotFoundException();
  }
}
