import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

// one alias per layer; a layer may only reach the ones listed here
const allowed: Record<string, string[]> = {
  domain: ['domain'],
  data: ['data', 'domain'],
  i18n: ['i18n', 'domain'],
  ui: ['ui', 'i18n'],
  hooks: ['hooks', 'data', 'domain', 'i18n'],
  features: ['features', 'hooks', 'ui', 'data', 'domain', 'i18n'],
  app: ['features', 'ui', 'data', 'domain', 'i18n'],
};

test('layers import each other by alias, and only downwards', () => {
  for (const file of readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f) && f.includes('/'))) {
    const layer = file.split('/')[0];
    for (const [, path] of readFileSync(`src/${file}`, 'utf8').matchAll(/(?:from |import\(|^import )['"]([.@][^'"]*)['"]/gm)) {
      assert.ok(!path.startsWith('.'), `${file}: relative import ${path}`);
      const target = /^@(domain|data|features|hooks|i18n|ui)(?:\/|$)/.exec(path)?.[1];
      if (target) assert.ok(allowed[layer].includes(target), `${file}: ${layer} must not import ${target}`);
    }
  }
});
