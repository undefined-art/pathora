import type { LatLon } from '@domain/types.ts';

export function boundsOf(coords: LatLon[]): [number, number, number, number] {
  const lons = coords.map((p) => p.lon);
  const lats = coords.map((p) => p.lat);
  return [Math.min(...lons) - 0.005, Math.min(...lats) - 0.005, Math.max(...lons) + 0.005, Math.max(...lats) + 0.005];
}

export const toPoints = (places: LatLon[]): GeoJSON.FeatureCollection => ({
  type: 'FeatureCollection',
  features: places.map((p, n) => ({
    type: 'Feature',
    properties: { n: String(n + 1) },
    geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
  })),
});

export const toLines = (routes: LatLon[][]): GeoJSON.FeatureCollection => ({
  type: 'FeatureCollection',
  features: routes
    .filter((r) => r.length > 1)
    .map((r) => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: r.map((p) => [p.lon, p.lat]) } })),
});
