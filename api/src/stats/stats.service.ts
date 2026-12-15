import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Muscle } from '../generated/prisma/enums.js';
import { LEVELS, levelFor } from './levels';

const MUSCLES = Object.values(Muscle);
const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (s: string, n: number) => {
  const d = new Date(`${s}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return iso(d);
};
const mondayOf = (s: string) => {
  const d = new Date(`${s}T00:00:00Z`);
  return addDays(s, -((d.getUTCDay() + 6) % 7));
};

@Injectable()
export class StatsService {
  constructor(private readonly prisma: PrismaService) {}

  async muscles(userId: string) {
    const sums = await this.prisma.workoutEntry.groupBy({
      by: ['exerciseId'],
      where: { userId },
      _sum: { sets: true },
    });
    const links = sums.length
      ? await this.prisma.exerciseMuscle.findMany({
          where: { exerciseId: { in: sums.map((s) => s.exerciseId) } },
        })
      : [];
    const sets = new Map(sums.map((s) => [s.exerciseId, s._sum.sets ?? 0]));
    const points = Object.fromEntries(MUSCLES.map((m) => [m, 0])) as Record<
      Muscle,
      number
    >;
    for (const l of links) {
      points[l.muscle] +=
        (sets.get(l.exerciseId) ?? 0) * (l.role === 'PRIMARY' ? 1 : 0.5);
    }
    const muscles = MUSCLES.map((m) => ({
      muscle: m,
      points: points[m],
      ...levelFor(points[m]),
    })).sort((a, b) => b.points - a.points);
    return { levels: LEVELS, muscles };
  }

  async overview(userId: string, todayParam?: string) {
    const today = todayParam ?? iso(new Date());
    const rows = await this.prisma.workoutEntry.findMany({
      where: { userId },
      select: {
        date: true,
        sets: true,
        reps: true,
        weightKg: true,
        perSide: true,
      },
    });
    const days = new Set<string>();
    const byWeek = new Map<string, number>();
    let sets = 0;
    let volume = 0;
    for (const r of rows) {
      const d = iso(r.date);
      days.add(d);
      sets += r.sets;
      volume += r.sets * r.reps * r.weightKg * (r.perSide ? 2 : 1);
      const w = mondayOf(d);
      byWeek.set(w, (byWeek.get(w) ?? 0) + r.sets);
    }
    const thisWeek = mondayOf(today);
    return {
      totals: { days: days.size, sets, volumeKg: Math.round(volume) },
      thisWeekDays: [...days].filter((d) => mondayOf(d) === thisWeek).length,
      weeklySets: Array.from({ length: 8 }, (_, i) => {
        const weekStart = addDays(thisWeek, -7 * (7 - i));
        return { weekStart, sets: byWeek.get(weekStart) ?? 0 };
      }),
    };
  }
}
