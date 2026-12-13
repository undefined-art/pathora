import { distanceKm } from '@domain/geo.ts';
import type { LatLon } from '@domain/types.ts';

export function orderRoute(points: LatLon[], start?: LatLon, end?: LatLon): number[] {
  if (points.length < 2) return points.map((_, i) => i);
  const length = (order: number[]) => {
    const path = order.map((i) => points[i]);
    if (start) path.unshift(start);
    if (end) path.push(end);
    return path.slice(1).reduce((sum, p, i) => sum + distanceKm(path[i], p), 0);
  };
  const nearest = (first: number) => {
    const order = [first];
    const left = new Set(points.keys());
    left.delete(first);
    while (left.size) {
      const last = points[order[order.length - 1]];
      let best = -1;
      for (const i of left) if (best < 0 || distanceKm(last, points[i]) < distanceKm(last, points[best])) best = i;
      order.push(best);
      left.delete(best);
    }
    return order;
  };
  let best: number[] = [];
  const firsts = start
    ? [[...points.keys()].reduce((a, b) => (distanceKm(start, points[b]) < distanceKm(start, points[a]) ? b : a))]
    : [...points.keys()];
  for (const f of firsts) {
    const order = nearest(f);
    if (!best.length || length(order) < length(best)) best = order;
  }
  for (let improved = true; improved; ) {
    improved = false;
    for (let i = 0; i < best.length - 1; i++) {
      for (let j = i + 1; j < best.length; j++) {
        const next = [...best.slice(0, i), ...best.slice(i, j + 1).reverse(), ...best.slice(j + 1)];
        if (length(next) < length(best) - 1e-9) {
          best = next;
          improved = true;
        }
      }
    }
  }
  return best;
}
