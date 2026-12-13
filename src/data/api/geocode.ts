import type { Lang, LatLon } from '@domain/types.ts';
import { getJson } from '@data/api/http';

export type SearchHit = LatLon & { name: string; country: string; detail: string };

export async function search(query: string, lang: Lang, citiesOnly: boolean, near?: LatLon): Promise<SearchHit[]> {
  const photonLang = lang === 'en' || lang === 'de' ? lang : 'default';
  let url = `https://photon.komoot.io/api?limit=8&lang=${photonLang}&q=${encodeURIComponent(query)}`;
  if (citiesOnly) url += '&layer=city';
  if (near) url += `&lat=${near.lat}&lon=${near.lon}`;
  const json = await getJson(url, {}, 15000);
  const size = (f: any) => ['city', 'town'].indexOf(f.properties.osm_value) + 1 || 9;
  if (citiesOnly) json.features.sort((a: any, b: any) => size(a) - size(b));
  return json.features.map((f: any) => {
    const p = f.properties;
    const name = p.name ?? [p.street, p.housenumber].filter(Boolean).join(' ');
    return {
      name,
      country: p.country ?? '',
      detail: [p.street && p.name ? p.street : null, p.city, p.state, p.country].filter(Boolean).join(', '),
      lon: f.geometry.coordinates[0],
      lat: f.geometry.coordinates[1],
    };
  });
}
