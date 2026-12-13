import { LANGS } from '@domain/types.ts';
import type { Category, LatLon, Place } from '@domain/types.ts';
import { form, getJson } from '@data/api/http';

const chunk = <T>(list: T[], size: number) =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));

const CLASSES: Record<Category, number[]> = {
  museum: [33506],
  art: [1007870, 24354, 179700],
  nature: [22698, 1107656],
  fun: [43501, 2281788, 194195],
  religion: [1370598, 44613],
  sight: [23413, 16560, 4989906, 174782, 12280, 12518, 570116, 839954, 82117],
};

type Found = LatLon & { id: string; popularity: number; category: Category };

async function nearby(center: LatLon, limit: number): Promise<Found[]> {
  const classes = Object.entries(CLASSES).flatMap(([c, ids]) => ids.map((id) => `(wd:Q${id} "${c}")`));
  const query = `SELECT ?i ?loc ?n (SAMPLE(?c) AS ?cat) WHERE {
    { SELECT ?i ?loc ?n WHERE {
        SERVICE wikibase:around { ?i wdt:P625 ?loc.
          bd:serviceParam wikibase:center "Point(${center.lon} ${center.lat})"^^geo:wktLiteral; wikibase:radius "8". }
        ?i wikibase:sitelinks ?n. FILTER(?n >= 5)
      } ORDER BY DESC(?n) LIMIT 700 }
    hint:Prior hint:runFirst true.
    ?i wdt:P31 ?type.
    VALUES (?root ?c) { ${classes.join(' ')} }
    ?type wdt:P279* ?root.
  } GROUP BY ?i ?loc ?n ORDER BY DESC(?n) LIMIT ${limit}`;
  const json = await getJson('https://query.wikidata.org/sparql', form({ query }), 90000);
  const found = new Map<string, Found>();
  for (const row of json.results.bindings) {
    const id: string = row.i.value.split('/').pop();
    const point = /^Point\((\S+) (\S+)\)$/.exec(row.loc.value);
    if (point && !found.has(id))
      found.set(id, { id, lon: Number(point[1]), lat: Number(point[2]), popularity: Number(row.n.value), category: row.cat.value });
  }
  return [...found.values()];
}

export async function fetchPlaces(center: LatLon, limit = 150): Promise<Place[]> {
  const found = new Map((await nearby(center, limit)).map((f) => [f.id, f]));
  const top = [...found.keys()];

  const places: Place[] = [];
  for (const part of chunk(top, 50)) {
    const json = await getJson(
      `https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&ids=${part.join('%7C')}` +
        `&props=labels%7Cclaims%7Csitelinks&languages=${LANGS.join('%7C')}`,
    );
    for (const id of part) {
      const entity = json.entities?.[id];
      const source = found.get(id)!;
      const names: Place['names'] = {};
      const wiki: Place['wiki'] = {};
      for (const l of LANGS) {
        const name = entity?.labels?.[l]?.value;
        if (name) names[l] = name.slice(0, 300);
        const title = entity?.sitelinks?.[`${l}wiki`]?.title;
        if (title) wiki[l] = title;
      }
      if (!Object.keys(names).length) continue;
      const linked: string[] = ['P361', 'P527']
        .flatMap((p) => entity?.claims?.[p] ?? [])
        .map((c: any) => c.mainsnak?.datavalue?.value?.id)
        .filter((x: unknown) => typeof x === 'string' && /^Q\d{1,12}$/.test(x))
        .slice(0, 100);
      const image = entity?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
      places.push({
        ...source,
        names,
        wiki,
        ...(typeof image === 'string' ? { image } : {}),
        ...(linked.length ? { linked } : {}),
      });
    }
  }
  return places;
}
