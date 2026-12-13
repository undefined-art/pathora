import { clock, dayDate } from '@domain/format.ts';
import { schedule } from '@domain/schedule.ts';
import { placeName } from '@domain/types.ts';
import type { Lang, Trip } from '@domain/types.ts';

export function toText(trip: Trip, lang: Lang, dayLabel: string): string {
  const days = trip.days.map((d, i) => {
    const title = [`${dayLabel} ${i + 1}`, dayDate(trip.settings.startDate, i, lang), trip.stops[d.stop].name];
    const lines = schedule(trip, i).slots.map((s) => `  ${clock(s.start)} ${placeName(s.place, lang)}`);
    return [title.filter(Boolean).join(' · '), ...lines].join('\n');
  });
  return [trip.name, ...days].join('\n\n');
}
