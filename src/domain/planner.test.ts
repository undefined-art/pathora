import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseTrip, exportTrip } from '@domain/exchange/file.ts';
import { trip } from '@domain/fixtures.ts';
import { family, generatePlan, needsRebuild } from '@domain/planner.ts';
import { schedule } from '@domain/schedule.ts';
import type { Trip } from '@domain/types.ts';

test('plan respects time window, must, excluded, pinned and never repeats a place', () => {
  const t = trip();
  t.must = ['Q5019'];
  t.excluded = ['Q5000'];
  t.days = generatePlan(t);
  const ids = t.days.flatMap((d) => d.visits.map((v) => v.placeId));
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.includes('Q5019'));
  assert.ok(!ids.includes('Q5000'));
  t.days.forEach((_, i) => assert.ok(schedule(t, i).end <= t.settings.dayEnd * 60));

  const pinned = t.days[1].visits[0].placeId;
  t.days[1].visits[0].pinned = true;
  assert.ok(generatePlan(t)[1].visits.some((v) => v.placeId === pinned));
});

test('pinned places follow their city when cities are reordered, removed or shortened', () => {
  const t = trip();
  t.days = generatePlan(t);
  t.days[1].visits[0].pinned = true;
  t.days[2].visits[0].pinned = true;
  const [a, b] = [t.days[1].visits[0].placeId, t.days[2].visits[0].placeId];
  const dayOf = (days: Trip['days'], id: string) => days.findIndex((d) => d.visits.some((v) => v.placeId === id && v.pinned));

  const swapped = generatePlan({ ...t, stops: [t.stops[1], t.stops[0]] }, t.stops);
  assert.equal(dayOf(swapped, b), 0);
  assert.equal(dayOf(swapped, a), 3);

  const onlyB = generatePlan({ ...t, stops: [t.stops[1]], settings: { ...t.settings, totalDays: 1 } }, t.stops);
  assert.equal(dayOf(onlyB, b), 0);
  assert.equal(dayOf(onlyB, a), -1);

  const short = generatePlan({ ...t, settings: { ...t.settings, totalDays: 2 } }, t.stops);
  assert.equal(dayOf(short, a), 0);
});

test('only changes that affect the days ask for a rebuild', () => {
  const t = trip();
  const change = (patch: Partial<Trip['settings']>) => needsRebuild(t, { ...t, settings: { ...t.settings, ...patch } });
  assert.ok(!needsRebuild(t, { ...t, name: 'renamed' }));
  assert.ok(!change({ startDate: '2027-06-01' }));
  assert.ok(change({ pace: 'intense' }));
  assert.ok(change({ totalDays: 5 }));
  assert.ok(needsRebuild(t, { ...t, stops: [t.stops[1], t.stops[0]] }));
});

test('a complex is one visit, unless the user asks for more of it', () => {
  const t = trip();
  const [hill, cathedral, chapel, far] = t.stops[0].places;
  hill.linked = [cathedral.id, far.id];
  chapel.linked = [cathedral.id];
  far.lat += 0.1;
  assert.deepEqual([...family(t.stops[0].places, hill.id)].sort(), [hill.id, cathedral.id, chapel.id].sort());

  const count = (days: Trip['days']) => days.flatMap((d) => d.visits).filter((v) => [hill.id, cathedral.id, chapel.id].includes(v.placeId)).length;
  assert.equal(count(generatePlan(t)), 1);
  assert.equal(count(generatePlan({ ...t, must: [cathedral.id, chapel.id] })), 2);
  assert.deepEqual(parseTrip(exportTrip(t)), t);
});
