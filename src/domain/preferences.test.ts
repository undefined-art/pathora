import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withDefaults } from '@domain/preferences.ts';
import { defaultSettings } from '@domain/types.ts';

test('saved trip defaults are applied, broken values are ignored', () => {
  assert.deepEqual(withDefaults(null), defaultSettings());
  assert.deepEqual(withDefaults('{oops'), defaultSettings());
  assert.deepEqual(withDefaults('{"pace":"x","dayStart":20,"dayEnd":8,"interests":["bad"]}'), defaultSettings());
  const s = withDefaults('{"pace":"intense","transport":"car","dayStart":8,"dayEnd":22,"interests":["art"],"totalDays":9}');
  assert.deepEqual(s, { ...defaultSettings(), pace: 'intense', transport: 'car', dayStart: 8, dayEnd: 22, interests: ['art'] });
});
