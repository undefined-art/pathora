export const CATEGORIES = ['sight', 'museum', 'art', 'religion', 'nature', 'fun'] as const;
export type Category = (typeof CATEGORIES)[number];
export const PACES = ['relaxed', 'normal', 'intense'] as const;
export type Pace = (typeof PACES)[number];
export const TRANSPORTS = ['walk', 'transit', 'car'] as const;
export type Transport = (typeof TRANSPORTS)[number];
export const LANGS = ['en', 'de', 'pl', 'da'] as const;
export type Lang = (typeof LANGS)[number];

export type LatLon = { lat: number; lon: number };

export type Place = LatLon & {
  id: string;
  category: Category;
  names: Partial<Record<Lang, string>>;
  popularity: number;
  image?: string;
  wiki: Partial<Record<Lang, string>>;
  linked?: string[];
};

export type Stop = LatLon & {
  name: string;
  country: string;
  days: number | null;
  lodging: (LatLon & { name: string }) | null;
  places: Place[];
};

export type Settings = {
  startDate: string;
  totalDays: number;
  interests: Category[];
  pace: Pace;
  dayStart: number;
  dayEnd: number;
  transport: Transport;
};

export type Visit = { placeId: string; pinned: boolean };
export type Day = { stop: number; visits: Visit[] };

export type Trip = {
  name: string;
  settings: Settings;
  stops: Stop[];
  days: Day[];
  must: string[];
  excluded: string[];
};

export const defaultSettings = (): Settings => ({
  startDate: '',
  totalDays: 3,
  interests: [],
  pace: 'normal',
  dayStart: 9,
  dayEnd: 19,
  transport: 'walk',
});

export const placeName = (p: Place, lang: Lang) => p.names[lang] ?? p.names.en ?? Object.values(p.names)[0] ?? p.id;
