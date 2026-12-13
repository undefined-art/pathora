import { allocateDays, score } from '@domain/days.ts';
import { distanceKm, travelMinutes } from '@domain/geo.ts';
import { orderRoute } from '@domain/route.ts';
import { schedule } from '@domain/schedule.ts';
import type { Day, Pace, Place, Stop, Trip, Visit } from '@domain/types.ts';

const MAX_PER_DAY: Record<Pace, number> = { relaxed: 3, normal: 5, intense: 8 };

export function family(places: Place[], id: string): Set<string> {
  const found = new Set([id]);
  for (const current of found) {
    const a = places.find((p) => p.id === current);
    if (!a) continue;
    for (const b of places) {
      const linked = a.linked?.includes(b.id) || b.linked?.includes(a.id);
      if (linked && distanceKm(a, b) <= 0.3) found.add(b.id);
    }
  }
  return found;
}

export function needsRebuild(old: Trip, next: Trip): boolean {
  const inputs = ({ settings: { startDate, interests, ...rest }, stops }: Trip) =>
    JSON.stringify([rest, [...interests].sort(), stops.map((s) => [s.lat, s.lon, s.days, s.lodging, s.places.length])]);
  return inputs(old) !== inputs(next);
}

export function generatePlan(trip: Trip, previousStops: Stop[] = trip.stops): Day[] {
  const { settings } = trip;
  const perStop = allocateDays(trip.stops, settings);
  const days: Day[] = perStop.flatMap((n, stop) => Array.from({ length: n }, () => ({ stop, visits: [] as Visit[] })));
  const must = new Set(trip.must);
  const excluded = new Set(trip.excluded);
  const used = new Set<string>();

  trip.days.forEach((old, i) => {
    const city = previousStops[old.stop];
    const cityDays = days.filter((d) => trip.stops[d.stop].lat === city.lat && trip.stops[d.stop].lon === city.lon);
    const nth = trip.days.slice(0, i).filter((d) => d.stop === old.stop).length;
    const day = cityDays[Math.min(nth, cityDays.length - 1)];
    if (!day) return;
    for (const v of old.visits) {
      if (v.pinned && !excluded.has(v.placeId)) {
        day.visits.push(v);
        used.add(v.placeId);
      }
    }
  });

  const blocked = new Set<string>();
  const block = (id: string) => trip.stops.forEach((s) => family(s.places, id).forEach((x) => blocked.add(x)));
  [...used, ...must].forEach(block);

  days.forEach((day, index) => {
    const stop = trip.stops[day.stop];
    const pool = stop.places.filter((p) => !excluded.has(p.id));
    const draft: Trip = { ...trip, days };
    const ordered = (visits: Visit[]) => {
      const points = visits.map((v) => stop.places.find((p) => p.id === v.placeId)!);
      const home = stop.lodging ?? undefined;
      return orderRoute(points, home, home).map((i) => visits[i]);
    };
    const fits = (visits: Visit[]) => {
      day.visits = visits;
      return schedule(draft, index).end <= settings.dayEnd * 60;
    };
    day.visits = day.visits.filter((v) => stop.places.some((p) => p.id === v.placeId));

    while (day.visits.length < MAX_PER_DAY[settings.pace]) {
      const current = day.visits;
      const here = current.map((v) => stop.places.find((p) => p.id === v.placeId)!);
      const rank = (p: Place) => {
        const near = here.length ? Math.min(...here.map((h) => travelMinutes(h, p, settings.transport))) : 0;
        return (must.has(p.id) ? 1000 : 0) + score(p, settings.interests) / (1 + near / 30);
      };
      const candidates = pool.filter((p) => !used.has(p.id) && (must.has(p.id) || !blocked.has(p.id))).sort((a, b) => rank(b) - rank(a));
      let added: Visit[] | null = null;
      for (const p of candidates.slice(0, 40)) {
        const next = ordered([...current, { placeId: p.id, pinned: false }]);
        if (fits(next)) {
          added = next;
          used.add(p.id);
          block(p.id);
          break;
        }
      }
      day.visits = added ?? current;
      if (!added) break;
    }
  });
  return days;
}
