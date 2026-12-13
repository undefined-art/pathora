import { isDate } from '@domain/format.ts';
import { CATEGORIES, LANGS, PACES, TRANSPORTS } from '@domain/types.ts';
import type { Lang, Place, Stop, Trip } from '@domain/types.ts';

export const MAX_IMPORT_BYTES = 3_000_000;

export const exportTrip = (trip: Trip) => JSON.stringify({ app: 'pathora', version: 1, trip });

// files come from other people, check every field
function fail(what: string): never {
  throw new Error(`Invalid trip file: ${what}`);
}
const obj = (v: unknown, w: string) =>
  typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : fail(w);
const arr = (v: unknown, max: number, w: string) => (Array.isArray(v) && v.length <= max ? v : fail(w));
const str = (v: unknown, w: string, max = 300) => (typeof v === 'string' && v.length <= max ? v : fail(w));
const num = (v: unknown, min: number, max: number, w: string) =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : fail(w);
const int = (v: unknown, min: number, max: number, w: string) =>
  Number.isInteger(num(v, min, max, w)) ? (v as number) : fail(w);
const bool = (v: unknown, w: string) => (typeof v === 'boolean' ? v : fail(w));
const oneOf = <T extends string>(v: unknown, list: readonly T[], w: string) =>
  list.includes(v as T) ? (v as T) : fail(w);
const latLon = (o: Record<string, unknown>) => ({ lat: num(o.lat, -90, 90, 'lat'), lon: num(o.lon, -180, 180, 'lon') });
const qid = (v: unknown) => (/^Q\d{1,12}$/.test(str(v, 'id')) ? (v as string) : fail('id'));
const texts = (v: unknown): Partial<Record<Lang, string>> => {
  const o = obj(v, 'names');
  return Object.fromEntries(LANGS.filter((l) => o[l] !== undefined).map((l) => [l, str(o[l], 'name')]));
};

function place(v: unknown): Place {
  const o = obj(v, 'place');
  return {
    ...latLon(o),
    id: qid(o.id),
    category: oneOf(o.category, CATEGORIES, 'category'),
    names: texts(o.names),
    wiki: texts(o.wiki),
    popularity: num(o.popularity, 0, 100000, 'popularity'),
    ...(o.image === undefined ? {} : { image: str(o.image, 'image') }),
    ...(o.linked === undefined ? {} : { linked: arr(o.linked, 100, 'linked').map(qid) }),
  };
}

function stop(v: unknown): Stop {
  const o = obj(v, 'stop');
  const home = o.lodging === null ? null : obj(o.lodging, 'lodging');
  return {
    ...latLon(o),
    name: str(o.name, 'stop name'),
    country: str(o.country, 'country'),
    days: o.days === null ? null : int(o.days, 1, 60, 'stop days'),
    lodging: home && { ...latLon(home), name: str(home.name, 'lodging name') },
    places: arr(o.places, 400, 'places').map(place),
  };
}

export function parseTrip(text: string): Trip {
  if (text.length > MAX_IMPORT_BYTES) fail('too large');
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    fail('not JSON');
  }
  const root = obj(json, 'root');
  if (root.app !== 'pathora' || root.version !== 1) fail('unsupported format');
  const t = obj(root.trip, 'trip');
  const s = obj(t.settings, 'settings');
  const date = str(s.startDate, 'date', 10);
  const stops = arr(t.stops, 20, 'stops').map(stop);
  const settings = {
    startDate: date === '' || isDate(date) ? date : fail('date'),
    totalDays: int(s.totalDays, 1, 60, 'days'),
    interests: arr(s.interests, CATEGORIES.length, 'interests').map((c) => oneOf(c, CATEGORIES, 'interest')),
    pace: oneOf(s.pace, PACES, 'pace'),
    dayStart: int(s.dayStart, 0, 23, 'start hour'),
    dayEnd: int(s.dayEnd, 1, 24, 'end hour'),
    transport: oneOf(s.transport, TRANSPORTS, 'transport'),
  };
  return {
    name: str(t.name, 'name'),
    settings,
    stops,
    days: arr(t.days, 1200, 'days').map((d) => {
      const o = obj(d, 'day');
      return {
        stop: int(o.stop, 0, stops.length - 1, 'day stop'),
        visits: arr(o.visits, 30, 'visits').map((v) => {
          const x = obj(v, 'visit');
          return { placeId: qid(x.placeId), pinned: bool(x.pinned, 'pinned') };
        }),
      };
    }),
    must: arr(t.must, 500, 'must').map(qid),
    excluded: arr(t.excluded, 5000, 'excluded').map(qid),
  };
}
