import { imageCredit, summary } from '@data/api';
import { getValue, setValue } from '@data/db';
import type { Lang, Place } from '@domain/types.ts';

export async function describe(place: Place, lang: Lang): Promise<string> {
  const use = place.wiki[lang] ? lang : 'en';
  const title = place.wiki[use];
  if (!title) return '';
  const key = `summary:${use}:${place.id}`;
  const cached = await getValue(key);
  if (cached) return cached;
  const text = await summary(use, title);
  if (text) await setValue(key, text);
  return text;
}

export async function credit(file: string): Promise<string> {
  const key = `credit:${file}`;
  const cached = await getValue(key);
  if (cached) return cached;
  const text = await imageCredit(file);
  if (text) await setValue(key, text);
  return text;
}
