import { defaultSettings } from '@domain/types.ts';
import type { Place, Stop, Trip } from '@domain/types.ts';

const place = (n: number, lat: number, lon: number, popularity = 10): Place => ({
  id: `Q${n}`,
  lat,
  lon,
  popularity,
  category: 'sight',
  names: { en: `P<${n}>` },
  wiki: {},
});
const stop = (name: string, base: number): Stop => ({
  name,
  country: 'X',
  lat: base,
  lon: 10,
  days: null,
  lodging: null,
  places: Array.from({ length: 20 }, (_, i) => place(base * 100 + i, base + i * 0.001, 10, 20 - i)),
});
export const trip = (): Trip => ({
  name: 'T',
  settings: { ...defaultSettings(), totalDays: 4, startDate: '2027-05-01' },
  stops: [stop('A', 50), stop('B', 52)],
  days: [],
  must: [],
  excluded: [],
});
