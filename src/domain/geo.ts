import type { LatLon, Transport } from '@domain/types.ts';

export function distanceKm(a: LatLon, b: LatLon): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function travelMinutes(a: LatLon, b: LatLon, mode: Transport): number {
  const km = distanceKm(a, b) * 1.3;
  const walk = (km / 4.5) * 60;
  if (mode === 'walk') return walk;
  if (mode === 'car') return Math.min(walk, (km / 25) * 60 + 6);
  return Math.min(walk, (km / 18) * 60 + 8);
}

export function transferMinutes(a: LatLon, b: LatLon): number {
  const km = distanceKm(a, b);
  return km <= 600 ? (km * 1.25 * 60) / 80 : (km / 750) * 60 + 210;
}
