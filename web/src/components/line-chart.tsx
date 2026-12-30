import { fmt, shortDate } from '@/lib/types';

type Point = { date: string; value: number };

export function LineChart({ points, unit }: { points: Point[]; unit: string }) {
  if (points.length === 0) return null;

  const W = 320;
  const H = 130;
  const left = 34;
  const right = 12;
  const top = 14;
  const bottom = 24;
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const flat = max === min;
  const span = max - min || 1;

  const x = (i: number) =>
    points.length === 1
      ? (left + W - right) / 2
      : left + (i * (W - left - right)) / (points.length - 1);
  const y = (v: number) =>
    flat ? top + (H - top - bottom) / 2 : H - bottom - ((v - min) / span) * (H - top - bottom);

  const path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`)
    .join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Evolución en ${unit}`}>
      <line x1={left} x2={W - right} y1={y(max)} y2={y(max)} stroke="var(--border)" />
      {!flat && <line x1={left} x2={W - right} y1={y(min)} y2={y(min)} stroke="var(--border)" />}
      <text x={left - 4} y={y(max) + 3} textAnchor="end" fontSize="9" fill="var(--muted-foreground)">
        {fmt(max)}
      </text>
      {!flat && (
        <text x={left - 4} y={y(min) + 3} textAnchor="end" fontSize="9" fill="var(--muted-foreground)">
          {fmt(min)}
        </text>
      )}
      <path
        d={path}
        fill="none"
        stroke="var(--primary)"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {points.map((p, i) => (
        <circle key={p.date} cx={x(i)} cy={y(p.value)} r="3.5" fill="var(--primary)">
          <title>{`${shortDate(p.date)}: ${fmt(p.value)} ${unit}`}</title>
        </circle>
      ))}
      <text
        x={x(0)}
        y={H - 6}
        textAnchor={points.length === 1 ? 'middle' : 'start'}
        fontSize="10"
        fill="var(--muted-foreground)"
      >
        {shortDate(points[0].date)}
      </text>
      {points.length > 1 && (
        <text x={x(points.length - 1)} y={H - 6} textAnchor="end" fontSize="10" fill="var(--muted-foreground)">
          {shortDate(points[points.length - 1].date)}
        </text>
      )}
    </svg>
  );
}