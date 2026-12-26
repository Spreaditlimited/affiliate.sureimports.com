import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const ts = require('typescript');
function module(file, mocks) {
  const mod = { exports: {} };
  const code = ts.transpileModule(readFileSync(new URL('../' + file, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext('(function(require,module,exports){' + code + '\n})', { console, Date })(id => mocks[id] ?? (id === 'server-only' ? {} : require(id)), mod, mod.exports);
  return mod.exports;
}
function harness() {
  const created = [], memberships = [];
  const prisma = { affiliate_accounts: { create: async ({ data }) => { created.push(data); return { id: 7, ...data }; } } };
  const policy = module('lib/security/publicFormPolicy.ts', {});
  const adapter = module('lib/apple/adapter.ts', {
    '@/lib/prisma': { prisma }, 'next/headers': {},
    './policy.mjs': { token: () => 'random-token', digest: () => 'digest' },
    '@/lib/security/crypto': { encryptPrivateValue: x => x, decryptPrivateValue: x => x, secureFingerprint: x => x },
    '@/lib/auth/password': { hashPassword: async () => 'unusable-password', verifyPassword: async () => false },
    '@/lib/auth/session': {}, '@/lib/auth/config': { AUTH_CONSENT_VERSION: 'current-terms' },
    '@/lib/partners/membership': { reserveAffiliateMembership: async (_tx, hash, id) => memberships.push({ hash, id }) },
    '@/lib/data/countries': { isCountry: x => ['Nigeria', 'United Kingdom'].includes(x) },
    '@/lib/security/publicFormPolicy': policy,
  }).adapter;
  return { adapter, created, memberships };
}
const details = { firstName: 'Ada', lastName: 'Okafor', country: 'Nigeria', phone: '+234 800 000 0000', acceptedTerms: true };
test('provider signup rejects names with links or markup before creating records', async () => {
  for (const bad of ['https://spam.example', '<b>Ada</b>', 'Ada\nInjected']) {
    const h = harness();
    await assert.rejects(h.adapter.create('ada@example.com', { ...details, firstName: bad }), /name without/);
    assert.equal(h.created.length, 0);
  }
});
test('provider signup keeps country, phone and commercial membership requirements', async () => {
  const h = harness();
  await assert.rejects(h.adapter.create('ada@example.com', { ...details, country: 'invalid' }), /valid country/);
  await assert.rejects(h.adapter.create('ada@example.com', { ...details, phone: 'not a phone' }), /valid phone/);
  assert.equal(h.created.length, 0);
  const result = await h.adapter.create('ada@example.com', details);
  assert.equal(result.active, true);
  assert.equal(h.created[0].consentVersion, 'current-terms');
  assert.equal(h.memberships.length, 1);
  assert.equal(h.memberships[0].id, 7);
});
