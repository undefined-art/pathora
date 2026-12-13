import { withDefaults } from '@domain/preferences.ts';
import type { Defaults } from '@domain/preferences.ts';
import { getValue, setValue } from '@data/db';

export type ThemeChoice = 'auto' | 'light' | 'dark';

export const loadTheme = async (): Promise<ThemeChoice> => {
  const v = await getValue('theme');
  return v === 'light' || v === 'dark' ? v : 'auto';
};
export const saveTheme = (theme: ThemeChoice) => setValue('theme', theme);

export const loadDefaults = async () => withDefaults(await getValue('defaults'));
export const saveDefaults = ({ pace, transport, dayStart, dayEnd, interests }: Defaults) =>
  setValue('defaults', JSON.stringify({ pace, transport, dayStart, dayEnd, interests }));
