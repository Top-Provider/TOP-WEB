const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { NextRequest } = require('next/server');
process.env.MFA_ENCRYPTION_KEY = Buffer.alloc(32, 9).toString('base64');
const { generateSecret, generateSync } = require('otplib');
const { hashPassword, hashToken, verifyPassword } = require('../src/lib/password.ts');
const mfa = require('../src/lib/mfa.ts');
const accounts = require('../src/app/api/admin/accounts/route.ts');
const passwordRoute = require('../src/app/api/auth/password/route.ts');
const origin = 'http://localhost:3000';
const TOKEN = 'b'.repeat(64);
const SECRET = generateSecret();
afterEach(() => { delete globalThis.topDbPool; });
const req = (method, body, cookie = true) => new NextRequest(`${origin}/api/admin/accounts`, {
  method, headers: { origin, 'Content-Type': 'application/json', ...(cookie ? { cookie: `top_admin_session=${TOKEN}` } : {}) },
  body: body && method !== 'GET' ? JSON.stringify(body) : undefined,
});
async function db(overrides = {}) {
  const state = { sql: [], role: 'admin', passwordOk: true, ...overrides };
  const hash = await hashPassword('my-current-password');
  globalThis.topDbPool = { query: async (sql, values) => {
    state.sql.push([sql, values]);
    if (sql.includes('FROM admin_sessions s')) return { rows: [{ id: 1, username: 'boss@x.co', role: state.role }] };
    if (sql.includes('RETURNING attempts')) return { rows: [{ attempts: 1 }] };
    if (sql.startsWith('SELECT password_hash')) return { rows: [{ password_hash: hash }] };
    if (sql.startsWith('SELECT secret_enc')) return { rows: [{ secret_enc: mfa.encryptSecret(SECRET), last_step: 0 }] };
    if (sql.startsWith('UPDATE admin_totp')) return { rows: [{ account_id: 1 }], rowCount: 1 };
    if (sql.startsWith('INSERT INTO admin_accounts')) { state.inserted = values; return { rows: [{ id: 9 }] }; }
    if (sql.startsWith('SELECT id, username, role, is_active FROM admin_accounts')) return { rows: state.target ? [state.target] : [] };
    if (sql.includes('count(*)::int AS n FROM admin_accounts')) return { rows: [{ n: state.otherAdmins ?? 0 }] };
    if (sql.startsWith('SELECT 1 FROM admin_totp')) return { rows: state.enrolled ? [{}] : [] };
    if (sql.startsWith('UPDATE admin_accounts SET password_hash')) state.newHash = values[0];
    return { rows: [], rowCount: 1 };
  } };
  return state;
}
const proof = () => ({ password: 'my-current-password' });
const ran = (state, prefix) => state.sql.some(([sql]) => sql.startsWith(prefix));

test('account management requires an admin session (HR and anonymous are refused before touching data)', async () => {
  globalThis.topDbPool = { query: async () => ({ rows: [] }) };
  for (const method of ['GET', 'POST', 'PATCH']) assert.equal((await accounts[method](req(method, {}, false))).status, 401);
  const state = await db({ role: 'hr' });
  for (const method of ['GET', 'POST', 'PATCH']) assert.equal((await accounts[method](req(method, {}))).status, 403);
  assert.ok(!ran(state, 'INSERT INTO admin_accounts'));
});
test('creating an account needs the admin password and never stores the plaintext password', async () => {
  const state = await db();
  const missing = await accounts.POST(req('POST', { username: 'new@x.co', role: 'hr', password: 'wrong' }));
  assert.equal(missing.status, 401); assert.ok(!ran(state, 'INSERT INTO admin_accounts'));
  const response = await accounts.POST(req('POST', { username: 'New@X.co', role: 'hr', ...proof() }));
  assert.equal(response.status, 201);
  const body = await response.json();
  assert.equal(body.username, 'new@x.co'); assert.equal(body.password.length, 16); assert.equal(body.setupCode, undefined); assert.equal(body.enrollmentHours, 48);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.ok(state.inserted[1].startsWith('scrypt:') && !state.inserted[1].includes(body.password));
  assert.ok(await verifyPassword(body.password, state.inserted[1])); assert.equal(state.inserted[2], 'hr');
  const window = state.sql.find(([sql]) => sql.startsWith('INSERT INTO admin_mfa_setup_codes'));
  assert.match(window[0], /open_enrollment/); assert.deepEqual(window[1].slice(1), [9, '48']); // short, account-bound enrollment window
});
test('invalid usernames and roles are rejected', async () => {
  await db();
  for (const bad of [{ username: 'a b', role: 'hr' }, { username: 'x', role: 'hr' }, { username: 'ok@x.co', role: 'viewer' }, { username: 'ok@x.co', role: 'hr', extra: 1 }]) {
    assert.equal((await accounts.POST(req('POST', { ...bad, ...proof() }))).status, 400);
  }
});
test('you cannot deactivate or reset yourself, nor deactivate the last active admin', async () => {
  let state = await db({ target: { id: 1, username: 'boss@x.co', role: 'admin', is_active: true } });
  assert.equal((await accounts.PATCH(req('PATCH', { id: 1, action: 'deactivate', ...proof() }))).status, 409);
  state = await db({ target: { id: 2, username: 'other@x.co', role: 'admin', is_active: true }, otherAdmins: 0 });
  assert.equal((await accounts.PATCH(req('PATCH', { id: 2, action: 'deactivate', ...proof() }))).status, 409);
  assert.ok(!ran(state, 'UPDATE admin_accounts SET is_active'));
  state = await db({ target: { id: 2, username: 'other@x.co', role: 'admin', is_active: true }, otherAdmins: 1 });
  assert.equal((await accounts.PATCH(req('PATCH', { id: 2, action: 'deactivate', ...proof() }))).status, 200);
  assert.ok(ran(state, 'UPDATE admin_accounts SET is_active')); assert.ok(ran(state, 'DELETE FROM admin_sessions'));
});
test('reset-2fa wipes the authenticator and returns a new one-time setup code', async () => {
  const state = await db({ target: { id: 3, username: 'hr@x.co', role: 'hr', is_active: true } });
  const response = await accounts.PATCH(req('PATCH', { id: 3, action: 'reset-2fa', ...proof() }));
  assert.equal(response.status, 200); assert.match((await response.json()).setupCode, /^([A-Z2-9]{4}-){3}[A-Z2-9]{4}$/);
  for (const table of ['admin_totp', 'admin_recovery_codes', 'admin_sessions']) assert.ok(ran(state, `DELETE FROM ${table}`));
});
test('a setup code is only issued for accounts without 2FA yet', async () => {
  await db({ target: { id: 3, username: 'hr@x.co', role: 'hr', is_active: true }, enrolled: true });
  assert.equal((await accounts.PATCH(req('PATCH', { id: 3, action: 'setup-code', ...proof() }))).status, 409);
  await db({ target: null });
  assert.equal((await accounts.PATCH(req('PATCH', { id: 99, action: 'setup-code', ...proof() }))).status, 404);
});
test('changing your own password needs the current password, min length, and signs out other sessions', async () => {
  const state = await db();
  const call = (body) => passwordRoute.POST(new NextRequest(`${origin}/api/auth/password`, { method: 'POST', headers: { origin, 'Content-Type': 'application/json', cookie: `top_admin_session=${TOKEN}` }, body: JSON.stringify(body) }));
  assert.equal((await call({ ...proof(), newPassword: 'short' })).status, 400);
  assert.equal((await call({ password: 'wrong-password', newPassword: 'a-brand-new-password' })).status, 401);
  assert.ok(!state.newHash);
  const ok = await call({ ...proof(), newPassword: 'a-brand-new-password' });
  assert.equal(ok.status, 200); assert.ok(await verifyPassword('a-brand-new-password', state.newHash));
  const del = state.sql.find(([sql]) => sql.startsWith('DELETE FROM admin_sessions'));
  assert.deepEqual(del[1], [1, hashToken(TOKEN)]);
});
test('changing a role needs a valid role, cannot target yourself, and cannot demote the last admin', async () => {
  let state = await db({ target: { id: 2, username: 'other@x.co', role: 'admin', is_active: true }, otherAdmins: 0 });
  assert.equal((await accounts.PATCH(req('PATCH', { id: 2, action: 'set-role', ...proof() }))).status, 400); // role missing
  assert.equal((await accounts.PATCH(req('PATCH', { id: 2, action: 'set-role', role: 'hr', ...proof() }))).status, 409); // last admin
  assert.ok(!ran(state, 'UPDATE admin_accounts SET role'));
  state = await db({ target: { id: 1, username: 'boss@x.co', role: 'admin', is_active: true }, otherAdmins: 1 });
  assert.equal((await accounts.PATCH(req('PATCH', { id: 1, action: 'set-role', role: 'hr', ...proof() }))).status, 409); // self
  state = await db({ target: { id: 2, username: 'other@x.co', role: 'admin', is_active: true }, otherAdmins: 1 });
  assert.equal((await accounts.PATCH(req('PATCH', { id: 2, action: 'set-role', role: 'hr', ...proof() }))).status, 200);
  assert.deepEqual(state.sql.find(([sql]) => sql.startsWith('UPDATE admin_accounts SET role'))[1], ['hr', 2]);
});
test('deleting needs proof, never yourself or the last admin, and maps references to a friendly 409', async () => {
  let state = await db({ target: { id: 1, username: 'boss@x.co', role: 'admin', is_active: true } });
  assert.equal((await accounts.DELETE(req('DELETE', { id: 1, ...proof() }))).status, 409);
  state = await db({ target: { id: 2, username: 'o@x.co', role: 'admin', is_active: true }, otherAdmins: 0 });
  assert.equal((await accounts.DELETE(req('DELETE', { id: 2, ...proof() }))).status, 409);
  assert.ok(!ran(state, 'DELETE FROM admin_accounts'));
  state = await db({ target: { id: 3, username: 'h@x.co', role: 'hr', is_active: true } });
  assert.equal((await accounts.DELETE(req('DELETE', { id: 3, password: 'wrong' }))).status, 401);
  assert.ok(!ran(state, 'DELETE FROM admin_accounts'));
  assert.equal((await accounts.DELETE(req('DELETE', { id: 3, ...proof() }))).status, 200);
  assert.deepEqual(state.sql.find(([sql]) => sql.startsWith('DELETE FROM admin_accounts'))[1], [3]);
  const original = globalThis.topDbPool.query;
  globalThis.topDbPool.query = async (sql, values) => { if (sql.startsWith('DELETE FROM admin_accounts')) throw Object.assign(new Error('fk'), { code: '23503' }); return original(sql, values); };
  assert.equal((await accounts.DELETE(req('DELETE', { id: 3, ...proof() }))).status, 409);
});
test('account management step-up is the admin password only; a wrong password blocks every action', async () => {
  const target = { id: 2, username: 'other@x.co', role: 'hr', is_active: true };
  for (const [method, body] of [['PATCH', { id: 2, action: 'reset-password' }], ['PATCH', { id: 2, action: 'reset-2fa' }], ['DELETE', { id: 2 }], ['POST', { username: 'n@x.co', role: 'admin' }]]) {
    const state = await db({ target, otherAdmins: 1 });
    const denied = await accounts[method](req(method, { ...body, password: 'nope' }));
    assert.equal(denied.status, 401, `${method} ${body.action || ''}`);
    assert.ok(!ran(state, 'UPDATE admin_accounts') && !ran(state, 'DELETE FROM admin_accounts') && !ran(state, 'INSERT INTO admin_accounts'));
    const allowed = await accounts[method](req(method, { ...body, ...proof() }));
    assert.ok([200, 201].includes(allowed.status), `${method} ${body.action || ''} -> ${allowed.status}`);
  }
});
