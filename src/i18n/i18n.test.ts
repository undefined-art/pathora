import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { LANGS } from '@domain/types.ts';

test('all languages have the same keys', () => {
  const keys = (l: string) => Object.keys(JSON.parse(readFileSync(`src/i18n/${l}.json`, 'utf8'))).sort();
  for (const l of LANGS) assert.deepEqual(keys(l), keys('en'), l);
});
