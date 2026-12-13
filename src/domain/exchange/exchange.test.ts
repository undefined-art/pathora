import assert from 'node:assert/strict';
import { test } from 'node:test';
import { trip } from '@domain/fixtures.ts';
import { isDate } from '@domain/format.ts';
import { generatePlan } from '@domain/planner.ts';
import { exportTrip, parseTrip } from '@domain/exchange/file.ts';
import { toGpx } from '@domain/exchange/gpx.ts';

test('export round trip, hostile input rejected, GPX escaped', () => {
  const t = trip();
  t.days = generatePlan(t);
  assert.deepEqual(parseTrip(exportTrip(t)), t);
  assert.throws(() => parseTrip('{'));
  assert.throws(() => parseTrip(exportTrip(t).replace('"Q5001"', '"javascript:1"')));
  assert.throws(() => parseTrip(exportTrip({ ...t, days: [{ stop: 9, visits: [] }] })));
  assert.ok(!toGpx(t, 'en', 'Day').includes('P<'));
  assert.ok(isDate('2028-02-29') && !isDate('2027-02-29'));
});
