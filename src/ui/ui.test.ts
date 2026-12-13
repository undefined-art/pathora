import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

test('screens take their looks from src/ui only', () => {
  for (const dir of ['src/features', 'src/app'])
    for (const file of readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.tsx')))
      assert.doesNotMatch(readFileSync(`${dir}/${file}`, 'utf8'), /\b(style|contentContainerStyle)=\{(?!dark \? 'light')|StyleSheet|#[0-9a-fA-F]{6}\b/, `${dir}/${file}`);
});
