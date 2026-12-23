import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const module = { exports: {} };
vm.runInNewContext(ts.transpileModule(fs.readFileSync(new URL('../lib/theme-bootstrap.ts', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText, { exports: module.exports });
const { themeBootstrap } = module.exports;

for (const [name, saved, expected] of [
  ['new visitor', null, 'light'],
  ['saved light preference', 'light', 'light'],
  ['saved dark preference', 'dark', 'dark'],
  ['obsolete system preference', 'system', 'light'],
  ['blocked storage', new Error('Storage denied'), 'light'],
]) {
  test(`theme is ready before hydration: ${name}`, () => {
    const classes = new Set(['dark', 'unrelated']);
    const root = { style: {}, classList: {
      remove: (...values) => values.forEach(value => classes.delete(value)),
      add: value => classes.add(value),
    } };
    vm.runInNewContext(themeBootstrap, { document: { documentElement: root }, localStorage: {
      getItem: key => { assert.equal(key, 'sureimports-theme'); if (saved instanceof Error) throw saved; return saved; },
    } });
    assert.deepEqual([...classes], ['unrelated', expected]);
    assert.equal(root.style.colorScheme, expected);
  });
}
