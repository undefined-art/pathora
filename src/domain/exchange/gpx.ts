import { schedule } from '@domain/schedule.ts';
import { placeName } from '@domain/types.ts';
import type { Lang, Trip } from '@domain/types.ts';

const xml = (s: string) =>
  s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function toGpx(trip: Trip, lang: Lang, dayLabel: string): string {
  const routes = trip.days.map((d, i) => {
    const points = schedule(trip, i).slots.map(
      ({ place: p }) => `<rtept lat="${p.lat}" lon="${p.lon}"><name>${xml(placeName(p, lang))}</name></rtept>`,
    );
    return `<rte><name>${xml(`${dayLabel} ${i + 1} ${trip.stops[d.stop].name}`)}</name>${points.join('')}</rte>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Pathora" xmlns="http://www.topografix.com/GPX/1/1">${routes.join('')}</gpx>\n`;
}
