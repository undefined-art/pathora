import assert from 'node:assert/strict';
import { test } from 'node:test';
import { trip } from '@domain/fixtures.ts';
import { duration } from '@domain/format.ts';
import { generatePlan } from '@domain/planner.ts';
import { schedule } from '@domain/schedule.ts';

test('visits start on a quarter hour and durations read as hours', () => {
  const t = trip();
  t.days = generatePlan(t);
  t.days.forEach((_, i) => schedule(t, i).slots.forEach((s) => assert.equal(s.start % 15, 0)));
  assert.equal(duration(45), '45 min');
  assert.equal(duration(120), '2 h');
  assert.equal(duration(75), '1 h 15 min');
});
