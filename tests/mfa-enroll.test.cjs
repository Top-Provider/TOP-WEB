const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { NextRequest } = require('next/server');
process.env.MFA_ENCRYPTION_KEY = Buffer.alloc(32, 5).toString('base64');
const { generateSecret, generateSync } = require('otplib');
const { hashPassword, verifyPassword } = require('../src/lib/password.ts');
const mfa = require('../src/lib/mfa.ts');
const login = require('../src/app/api/auth/login/route.ts');
const options = require('../src/app/api/auth/mfa/enroll/options/route.ts');
const verify = require('../src/app/api/auth/mfa/enroll/verify/route.ts');
const origin = 'http://localhost:3000';
const TOKEN = 'c'.repeat(64);
const SECRET = generateSecret();
afterEach(() => { delete globalThis.topDbPool; });
const post = (path, body) => new NextRequest(`${origin}${path}`, { method: 'POST', headers: { origin, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
async function db(o = {}) {
  const state = { sql: [], open: true, consumeOk: true, mustChange: true, ...o };
  const hash = await hashPassword('initial-password-1');
  globalThis.topDbPool = { query: async (sql, values) => {
    state.sql.push([sql, values]);
    if (sql.includes('RETURNING attempts')) return { rows: [{ attempts: 1 }] };
    if (sql.startsWith('SELECT id, password_hash')) return { rows: [{ id: 7, password_hash: hash, role: 'hr', is_active: true }] };
    if (sql.startsWith('SELECT 1 FROM admin_totp')) return { rows: [], rowCount: 0 };
    if (sql.startsWith('SELECT 1 FROM admin_mfa_setup_codes')) return { rows: state.open ? [{}] : [] };
    if (sql.startsWith('UPDATE admin_mfa_setup_codes')) return { rows: state.consumeOk ? [{ code_hash: 'x' }] : [], rowCount: state.consumeOk ? 1 : 0 };
    if (sql.startsWith('UPDATE admin_mfa_challenges SET attempts')) return { rows: [{ token_hash: 'h', account_id: 7, purpose: 'enroll', challenge: state.pending ?? null, setup_verified: !!state.pending, must_change_password: state.mustChange }] };
    if (sql.startsWith('UPDATE admin_mfa_challenges SET challenge')) state.challengeState = values;
    if (sql.startsWith('SELECT id, username, role, is_active')) return { rows: [{ id: 7, username: 'new@x.co', role: 'hr', is_active: true }] };
    if (sql.startsWith('UPDATE admin_accounts SET password_hash')) state.newHash = values[0];
    if (sql.startsWith('INSERT INTO admin_sessions')) state.session = values;
    return { rows: [], rowCount: 1 };
  } };
  return state;
}
const ran = (state, prefix) => state.sql.some(([sql]) => sql.startsWith(prefix));

test('login tells a freshly-created user the enrollment window is open (and still issues no session)', async () => {
  const state = await db();
  const response = await login.POST(post('/api/auth/login', { username: 'new@x.co', password: 'initial-password-1' }));
  const body = await response.json();
  assert.equal(body.step, 'enroll'); assert.equal(body.openEnrollment, true);
  assert.equal(response.headers.get('set-cookie'), null); assert.ok(!state.session);
  await db({ open: false });
  const closed = await (await login.POST(post('/api/auth/login', { username: 'new@x.co', password: 'initial-password-1' }))).json();
  assert.equal(closed.openEnrollment, false);
});
test('enrollment without a setup code only works inside an open window, and forces a password change', async () => {
  let state = await db({ open: false });
  assert.equal((await options.POST(post('/api/auth/mfa/enroll/options', { mfaToken: TOKEN }))).status, 401);
  assert.ok(!state.challengeState);
  state = await db();
  const response = await options.POST(post('/api/auth/mfa/enroll/options', { mfaToken: TOKEN }));
  assert.equal(response.status, 200); const body = await response.json();
  assert.match(body.qr, /^data:image\/png;base64,/); assert.ok(body.secret);
  assert.equal(state.challengeState[3], true); // must_change_password
  assert.ok(!ran(state, 'UPDATE admin_mfa_setup_codes')); // window is only spent on success
});
test('first-login enrollment requires a new password, spends the window and replaces the initial password', async () => {
  const pending = mfa.encryptSecret(SECRET);
  const code = () => generateSync({ secret: SECRET });
  let state = await db({ pending });
  assert.equal((await verify.POST(post('/api/auth/mfa/enroll/verify', { mfaToken: TOKEN, code: code() }))).status, 400);
  assert.equal((await verify.POST(post('/api/auth/mfa/enroll/verify', { mfaToken: TOKEN, code: code(), newPassword: 'short' }))).status, 400);
  state = await db({ pending, consumeOk: false });
  const expired = await verify.POST(post('/api/auth/mfa/enroll/verify', { mfaToken: TOKEN, code: code(), newPassword: 'my-own-new-password' }));
  assert.equal(expired.status, 401); assert.ok(!state.session && !state.newHash && !ran(state, 'INSERT INTO admin_totp'));
  state = await db({ pending });
  const ok = await verify.POST(post('/api/auth/mfa/enroll/verify', { mfaToken: TOKEN, code: code(), newPassword: 'my-own-new-password' }));
  assert.equal(ok.status, 200); assert.equal((await ok.json()).recoveryCodes.length, 10);
  assert.ok(await verifyPassword('my-own-new-password', state.newHash)); assert.ok(state.session);
  const wrong = await db({ pending });
  assert.equal((await verify.POST(post('/api/auth/mfa/enroll/verify', { mfaToken: TOKEN, code: code() === '000000' ? '111111' : '000000', newPassword: 'my-own-new-password' }))).status, 401);
  assert.ok(!wrong.newHash && !wrong.session);
});
test('a setup-code enrollment (operator-issued) does not force a password change', async () => {
  const state = await db({ pending: mfa.encryptSecret(SECRET), mustChange: false });
  const ok = await verify.POST(post('/api/auth/mfa/enroll/verify', { mfaToken: TOKEN, code: generateSync({ secret: SECRET }) }));
  assert.equal(ok.status, 200); assert.ok(!state.newHash);
});
