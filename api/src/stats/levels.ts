export const LEVELS: {
  index: number;
  key: string;
  name: string;
  min: number;
}[] = [
  { index: 0, key: 'gris', name: 'Gris', min: 0 },
  { index: 1, key: 'verde', name: 'Verde', min: 3 },
  { index: 2, key: 'azul', name: 'Azul', min: 15 },
  { index: 3, key: 'morado', name: 'Morado', min: 40 },
  { index: 4, key: 'dorado', name: 'Dorado', min: 80 },
  { index: 5, key: 'esmeralda', name: 'Esmeralda', min: 150 },
];

export function levelFor(points: number) {
  let i = 0;
  for (const l of LEVELS) if (points >= l.min) i = l.index;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1];
  return {
    level: cur.index,
    key: cur.key,
    name: cur.name,
    nextLevel: next ? next.name : null,
    pointsToNext: next ? Number((next.min - points).toFixed(1)) : 0,
    progress: next
      ? Number(((points - cur.min) / (next.min - cur.min)).toFixed(3))
      : 1,
  };
}
