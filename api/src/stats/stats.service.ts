import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Muscle } from '../generated/prisma/enums.js';
import { LEVELS, levelFor } from './levels';
import { ACTIVE_MUSCLES } from '../training/muscles';

const MUSCLES = ACTIVE_MUSCLES;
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

  async muscles(userId: string, todayParam?: string) {
    const today = todayParam ?? iso(new Date());
    const from = new Date(`${addDays(today, -6)}T00:00:00Z`);

    const [sums, recent] = await Promise.all([
      this.prisma.workoutEntry.groupBy({
        by: ['exerciseId'],
        where: { userId },
        _sum: { sets: true },
        _max: { date: true },
      }),
      this.prisma.workoutEntry.groupBy({
        by: ['exerciseId'],
        where: { userId, date: { gte: from } },
        _sum: { sets: true },
      }),
    ]);
    const links = sums.length
      ? await this.prisma.exerciseMuscle.findMany({
          where: { exerciseId: { in: sums.map((s) => s.exerciseId) } },
        })
      : [];

    const sets = new Map(sums.map((s) => [s.exerciseId, s._sum.sets ?? 0]));
    const lastDate = new Map(
      sums.map((s) => [s.exerciseId, s._max.date ? iso(s._max.date) : null]),
    );
    const recentSets = new Map(
      recent.map((s) => [s.exerciseId, s._sum.sets ?? 0]),
    );

    const points = Object.fromEntries(MUSCLES.map((m) => [m, 0])) as Record<
      Muscle,
      number
    >;
    const week = Object.fromEntries(MUSCLES.map((m) => [m, 0])) as Record<
      Muscle,
      number
    >;
    const last = Object.fromEntries(MUSCLES.map((m) => [m, null])) as Record<
      Muscle,
      string | null
    >;

    for (const l of links) {
      if (!(l.muscle in points)) continue;
      const weight = l.role === 'PRIMARY' ? 1 : 0.5;
      points[l.muscle] += (sets.get(l.exerciseId) ?? 0) * weight;
      week[l.muscle] += (recentSets.get(l.exerciseId) ?? 0) * weight;
      const d = lastDate.get(l.exerciseId) ?? null;
      const cur = last[l.muscle];
      if (d && (!cur || d > cur)) last[l.muscle] = d;
    }

    const daysBetween = (a: string, b: string) =>
      Math.round((Date.parse(a) - Date.parse(b)) / 86_400_000);

    const muscles = MUSCLES.map((m) => ({
      muscle: m,
      points: points[m],
      weekPoints: week[m],
      lastTrained: last[m],
      daysSince: last[m] ? daysBetween(today, last[m]) : null,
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

  async exercises(userId: string) {
    const rows = await this.prisma.workoutEntry.findMany({
      where: { userId },
      select: {
        exerciseId: true,
        date: true,
        sets: true,
        reps: true,
        weightKg: true,
        perSide: true,
        exercise: { select: { name: true } },
      },
      orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
    });

    type Day = {
      date: string;
      weightKg: number;
      reps: number;
      sets: number;
      volumeKg: number;
    };
    type Acc = {
      exerciseId: string;
      name: string;
      totalSets: number;
      bestWeightKg: number;
      bestReps: number;
      bestVolumeKg: number;
      perSide: boolean;
      days: Map<string, Day>;
    };

    const map = new Map<string, Acc>();
    for (const r of rows) {
      const date = iso(r.date);
      const volume = r.sets * r.reps * r.weightKg * (r.perSide ? 2 : 1);
      let e = map.get(r.exerciseId);
      if (!e) {
        e = {
          exerciseId: r.exerciseId,
          name: r.exercise.name,
          totalSets: 0,
          bestWeightKg: 0,
          bestReps: 0,
          bestVolumeKg: 0,
          perSide: r.perSide,
          days: new Map(),
        };
        map.set(r.exerciseId, e);
      }
      e.totalSets += r.sets;
      e.bestWeightKg = Math.max(e.bestWeightKg, r.weightKg);
      e.bestReps = Math.max(e.bestReps, r.reps);
      e.bestVolumeKg = Math.max(e.bestVolumeKg, volume);
      e.perSide = r.perSide;

      const d = e.days.get(date) ?? {
        date,
        weightKg: 0,
        reps: 0,
        sets: 0,
        volumeKg: 0,
      };
      d.weightKg = Math.max(d.weightKg, r.weightKg);
      d.reps = Math.max(d.reps, r.reps);
      d.sets += r.sets;
      d.volumeKg += volume;
      e.days.set(date, d);
    }

    return [...map.values()]
      .map((e) => {
        const days = [...e.days.values()].map((d) => ({
          ...d,
          volumeKg: Math.round(d.volumeKg),
        }));
        const first = days[0];
        const last = days[days.length - 1];
        return {
          exerciseId: e.exerciseId,
          name: e.name,
          sessions: days.length,
          totalSets: e.totalSets,
          bestWeightKg: e.bestWeightKg,
          bestReps: e.bestReps,
          bestVolumeKg: Math.round(e.bestVolumeKg),
          perSide: e.perSide,
          firstDate: first.date,
          lastDate: last.date,
          weightChangeKg: Number((last.weightKg - first.weightKg).toFixed(1)),
          history: days.slice(-30),
        };
      })
      .sort(
        (a, b) =>
          b.lastDate.localeCompare(a.lastDate) || a.name.localeCompare(b.name),
      );
  }
}
