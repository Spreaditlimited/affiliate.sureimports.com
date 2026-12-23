import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
function route(affiliate) {
  const calls = [];
  const exports = {};
  const dependencies = {
    'next/server': { NextResponse: { json: (body, options) => ({ body, ...options }) } },
    '@/lib/auth/session': { currentAffiliate: async () => affiliate },
    '@/lib/dashboard/overview': { getDashboardNotifications: async id => { calls.push(id); return [{ id: 'notice', title: 'Account notice' }]; } },
  };
  new Function('exports', 'require', ts.transpileModule(fs.readFileSync(new URL('../app/api/account/notifications/route.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText)(exports, name => dependencies[name]);
  return { ...exports, calls };
}
test('notifications reject a signed-out request before reading balances', async () => {
  const api = route(null); const response = await api.GET();
  assert.equal(response.status, 401); assert.deepEqual(api.calls, []);
  assert.equal(response.headers['Cache-Control'], 'private, no-store');
});
test('notifications use the authenticated account, not a caller-selected account', async () => {
  const api = route({ id: 31 }); const response = await api.GET(new Request('https://affiliate.sureimports.com/api/account/notifications?affiliateId=99'));
  assert.deepEqual(api.calls, [31]); assert.equal(response.body.items.length, 1);
  assert.equal(response.headers['Cache-Control'], 'private, no-store');
});
