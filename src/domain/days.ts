import type { Category, Place, Settings, Stop } from '@domain/types.ts';

export function score(p: Place, interests: Category[]): number {
  const match = !interests.length || interests.includes(p.category) ? 1 : 0.35;
  return Math.log2(2 + p.popularity) * match;
}

export function allocateDays(stops: Stop[], settings: Settings): number[] {
  const result = stops.map((s) => s.days ?? 0);
  const auto = stops.map((s, i) => (s.days === null ? i : -1)).filter((i) => i >= 0);
  let rest = settings.totalDays - result.reduce((a, b) => a + b, 0);
  for (const i of auto) {
    result[i] = 1;
    rest--;
  }
  const weight = (i: number) =>
    1 +
    stops[i].places
      .map((p) => score(p, settings.interests))
      .sort((a, b) => b - a)
      .slice(0, 30)
      .reduce((a, b) => a + b, 0);
  while (rest > 0 && auto.length) {
    const i = auto.reduce((a, b) => (weight(b) / (result[b] + 1) > weight(a) / (result[a] + 1) ? b : a));
    result[i]++;
    rest--;
  }
  return result;
}
