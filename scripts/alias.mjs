// Node doesn't read tsconfig paths; Metro and tsc do
import { registerHooks } from 'node:module';

const src = new URL('../src/', import.meta.url);
const layer = /^@(domain|data|features|hooks|i18n|ui)(?=\/|$)/;

registerHooks({
  resolve: (specifier, context, next) => next(layer.test(specifier) ? new URL(specifier.slice(1), src).href : specifier, context),
});
