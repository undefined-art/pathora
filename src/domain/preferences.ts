import { CATEGORIES, PACES, TRANSPORTS, defaultSettings } from '@domain/types.ts';
import type { Settings } from '@domain/types.ts';

export type Defaults = Pick<Settings, 'pace' | 'transport' | 'dayStart' | 'dayEnd' | 'interests'>;

const hour = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 24;

export function withDefaults(json: string | null): Settings {
  const base = defaultSettings();
  let saved: Partial<Defaults> = {};
  try {
    saved = JSON.parse(json ?? '{}') ?? {};
  } catch {
    return base;
  }
  const { pace, transport, dayStart, dayEnd, interests } = saved;
  return {
    ...base,
    ...(PACES.includes(pace!) ? { pace: pace! } : {}),
    ...(TRANSPORTS.includes(transport!) ? { transport: transport! } : {}),
    ...(hour(dayStart) && hour(dayEnd) && dayStart < dayEnd ? { dayStart, dayEnd } : {}),
    ...(Array.isArray(interests) ? { interests: CATEGORIES.filter((c) => interests.includes(c)) } : {}),
  };
}
