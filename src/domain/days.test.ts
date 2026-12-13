import assert from 'node:assert/strict';
import { test } from 'node:test';
import { allocateDays } from '@domain/days.ts';
import { trip } from '@domain/fixtures.ts';

test('days are split between stops and manual values are kept', () => {
  const t = trip();
  assert.deepEqual(allocateDays(t.stops, t.settings), [2, 2]);
  t.stops[0].days = 3;
  assert.deepEqual(allocateDays(t.stops, t.settings), [3, 1]);
});
