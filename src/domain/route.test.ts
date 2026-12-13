import assert from 'node:assert/strict';
import { test } from 'node:test';
import { distanceKm } from '@domain/geo.ts';
import { orderRoute } from '@domain/route.ts';

test('route visits points on a line in order', () => {
  const points = [3, 0, 2, 1].map((x) => ({ lat: 0, lon: x }));
  const order = orderRoute(points, { lat: 0, lon: -1 });
  assert.deepEqual(order.map((i) => points[i].lon), [0, 1, 2, 3]);
  assert.ok(distanceKm({ lat: 0, lon: 0 }, { lat: 0, lon: 1 }) > 110);
});
