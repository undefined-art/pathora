import type { Lang } from '@domain/types.ts';
import { getJson } from '@data/api/http';

export const imageUrl = (file: string) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=800`;

export const imagePage = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`;

const plain = (html: string) =>
  html.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

export async function imageCredit(file: string): Promise<string> {
  const json = await getJson(
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=extmetadata' +
      `&iiextmetadatafilter=Artist%7CLicenseShortName&titles=File%3A${encodeURIComponent(file)}`,
    {},
    15000,
  );
  const meta = (Object.values(json.query?.pages ?? {})[0] as any)?.imageinfo?.[0]?.extmetadata;
  return [plain(meta?.Artist?.value ?? '').slice(0, 120), meta?.LicenseShortName?.value].filter(Boolean).join(' · ');
}

export async function summary(lang: Lang, title: string): Promise<string> {
  const json = await getJson(
    `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replaceAll(' ', '_'))}`,
    {},
    15000,
  );
  return json.extract ?? '';
}
