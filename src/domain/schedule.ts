import { transferMinutes, travelMinutes } from '@domain/geo.ts';
import type { Category, Trip, Place } from '@domain/types.ts';

export const VISIT_MINUTES: Record<Category, number> = {
  sight: 45,
  museum: 120,
  art: 60,
  religion: 40,
  nature: 75,
  fun: 150,
};

const quarter = (minutes: number) => Math.ceil((minutes - 0.01) / 15) * 15;

export type Slot = { place: Place; start: number; travel: number };

export function schedule(trip: Trip, dayIndex: number): { slots: Slot[]; transfer: number; end: number } {
  const day = trip.days[dayIndex];
  const stop = trip.stops[day.stop];
  const prev = trip.days[dayIndex - 1];
  const transfer = prev && prev.stop !== day.stop ? transferMinutes(trip.stops[prev.stop], stop) : 0;
  let time = trip.settings.dayStart * 60 + transfer;
  let from = stop.lodging;
  const byId = new Map(stop.places.map((p) => [p.id, p]));
  const slots: Slot[] = [];
  for (const v of day.visits) {
    const place = byId.get(v.placeId);
    if (!place) continue;
    const travel = from ? travelMinutes(from, place, trip.settings.transport) : 0;
    time = quarter(time + travel);
    slots.push({ place, start: time, travel });
    time += VISIT_MINUTES[place.category];
    from = { ...place, name: '' };
  }
  if (stop.lodging && from && slots.length) time += travelMinutes(from, stop.lodging, trip.settings.transport);
  return { slots, transfer, end: time };
}
