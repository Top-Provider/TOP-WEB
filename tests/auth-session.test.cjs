const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { NextRequest } = require('next/server');
const { hashPassword, hashToken } = require('../src/lib/password.ts');
const login = require('../src/app/api/auth/login/route.ts');
const logout = require('../src/app/api/auth/logout/route.ts');
const origin = 'http://localhost:3000';
afterEach(() => { delete globalThis.topDbPool; });
const loginRequest = () => new NextRequest(`${origin}/api/auth/login`, { method: 'POST', headers: { origin, 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'correct-test-password' }) });
process.env.MFA_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString('base64');
const { generateSecret, generateSync } = require('otplib');
const mfa = require('../src/lib/mfa.ts');
const verifyRoute = require('../src/app/api/auth/mfa/verify/route.ts');
const SECRET = generateSecret();
const mockDb = (state, { totp = false, recoveryOk = true, stepFresh = true, attempts = 1 } = {}) => async (sql, values) => {
  if (sql.includes('RETURNING attempts')) return { rows: [{ attempts }] };
  if (sql.startsWith('SELECT id, password_hash')) return { rows: [{ id: 7, password_hash: state.hash, role: 'admin', is_active: true }] };
  if (sql.startsWith('SELECT 1 FROM admin_totp')) return { rows: totp ? [{}] : [], rowCount: totp ? 1 : 0 };
  if (sql.startsWith('SELECT secret_enc')) return { rows: [{ secret_enc: mfa.encryptSecret(SECRET), last_step: 0 }] };
  if (sql.startsWith('UPDATE admin_totp')) return { rows: stepFresh ? [{ account_id: 7 }] : [], rowCount: stepFresh ? 1 : 0 };
  if (sql.startsWith('INSERT INTO admin_mfa_challenges')) state.challenge = values;
  if (sql.startsWith('UPDATE admin_mfa_challenges')) return { rows: [{ token_hash: 'h', account_id: 7, purpose: 'login', challenge: null, setup_verified: false }] };
  if (sql.startsWith('SELECT id, username, role, is_active')) return { rows: [{ id: 7, username: 'admin', role: 'admin', is_active: true }] };
  if (sql.startsWith('UPDATE admin_recovery_codes')) return { rows: recoveryOk ? [{ id: 1 }] : [], rowCount: recoveryOk ? 1 : 0 };
  if (sql.includes('count(*)')) return { rows: [{ n: 9 }] };
  if (sql.startsWith('INSERT INTO admin_sessions')) state.session = values;
  return { rows: [] };
};
const verifyRequest = (payload) => new NextRequest(`${origin}/api/auth/mfa/verify`, { method: 'POST', headers: { origin, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
const token64 = 'a'.repeat(64);
test('password alone never creates a session: accounts without 2FA must enroll first', async () => {
  const state = { hash: await hashPassword('correct-test-password') };
  globalThis.topDbPool = { query: mockDb(state) };
  const response = await login.POST(loginRequest());
  assert.equal(response.status, 200); assert.equal(response.headers.get('set-cookie'), null);
  const body = await response.json(); assert.equal(body.step, 'enroll'); assert.match(body.mfaToken, /^[a-f0-9]{64}$/);
  assert.equal(state.session, undefined); assert.equal(state.challenge[2], 'enroll');
});
const loginWith = (extra) => new NextRequest(`${origin}/api/auth/login`, { method: 'POST', headers: { origin, 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'correct-test-password', ...extra }) });
test('enrolled account: a correct password alone creates no session and asks for the authenticator code', async () => {
  const state = { hash: await hashPassword('correct-test-password') };
  globalThis.topDbPool = { query: mockDb(state, { totp: true }) };
  const response = await login.POST(loginWith({}));
  const body = await response.json();
  assert.equal(response.status, 200); assert.equal(response.headers.get('set-cookie'), null);
  assert.equal(body.step, 'mfa'); assert.match(body.mfaToken, /^[a-f0-9]{64}$/);
  assert.equal(state.session, undefined); assert.equal(state.challenge[2], 'login');
});
test('a wrong password never signs in, and a wrong code is still rejected when a code is supplied', async () => {
  const state = { hash: await hashPassword('correct-test-password') };
  globalThis.topDbPool = { query: mockDb(state, { totp: true }) };
  assert.equal((await login.POST(loginWith({ password: 'wrong-password-999' }))).status, 401);
  assert.equal((await login.POST(loginWith({ code: '000000' }))).status, 401);
  assert.equal(state.session, undefined);
});
test('single-form login: password plus a valid authenticator code starts the session', async () => {
  const state = { hash: await hashPassword('correct-test-password') };
  globalThis.topDbPool = { query: mockDb(state, { totp: true }) };
  const response = await login.POST(loginWith({ code: generateSync({ secret: SECRET }) }));
  assert.equal(response.status, 200); assert.match(response.headers.get('set-cookie'), /HttpOnly/i);
  assert.deepEqual((await response.json()).user, { username: 'admin', role: 'admin' });
  assert.ok(state.session);
});
test('single-form login: a recovery code works and a replayed code is refused', async () => {
  const state = { hash: await hashPassword('correct-test-password') };
  globalThis.topDbPool = { query: mockDb(state, { totp: true }) };
  const ok = await login.POST(loginWith({ recoveryCode: 'ABCDE-FGHJK' }));
  assert.equal(ok.status, 200); assert.equal((await ok.json()).recoveryCodesLeft, 9);
  const replay = { hash: state.hash };
  globalThis.topDbPool = { query: mockDb(replay, { totp: true, stepFresh: false }) };
  assert.equal((await login.POST(loginWith({ code: generateSync({ secret: SECRET }) }))).status, 401);
  assert.equal(replay.session, undefined);
});
test('a valid authenticator code completes login with an opaque HttpOnly cookie; logout revokes it', async () => {
  const state = {};
  globalThis.topDbPool = { query: mockDb(state, { totp: true }) };
  const response = await verifyRoute.POST(verifyRequest({ mfaToken: token64, code: generateSync({ secret: SECRET }) }));
  assert.equal(response.status, 200);
  const cookie = response.headers.get('set-cookie');
  assert.match(cookie, /HttpOnly/i); assert.match(cookie, /SameSite=strict/i); assert.match(cookie, /Max-Age=28800/i);
  const token = response.cookies.get('top_admin_session').value;
  assert.match(token, /^[a-f0-9]{64}$/); assert.equal(state.session[0], hashToken(token)); assert.notEqual(state.session[0], token);
  assert.deepEqual(await response.json(), { success: true, user: { username: 'admin', role: 'admin' } });
  globalThis.topDbPool.query = async (sql, values) => { assert.ok(sql.startsWith('DELETE FROM admin_sessions')); assert.deepEqual(values, [hashToken(token)]); return { rows: [] }; };
  const result = await logout.POST(new NextRequest(`${origin}/api/auth/logout`, { method: 'POST', headers: { origin, cookie: `top_admin_session=${token}` } }));
  assert.equal(result.status, 200); assert.match(result.headers.get('set-cookie'), /Max-Age=0/);
});
test('wrong, replayed, malformed or throttled second-factor attempts issue no session', async () => {
  const wrong = generateSync({ secret: SECRET }) === '000000' ? '111111' : '000000';
  for (const [options, payload, status] of [
    [{ totp: true }, { code: wrong }, 401],
    [{ totp: true, stepFresh: false }, { code: generateSync({ secret: SECRET }) }, 401], // same time step already used
    [{ totp: true, attempts: 6 }, { code: generateSync({ secret: SECRET }) }, 429], // lockout beats a correct code
    [{ recoveryOk: false }, { recoveryCode: 'ABCDE-FGHJK' }, 401],
  ]) {
    const state = {};
    globalThis.topDbPool = { query: mockDb(state, options) };
    const response = await verifyRoute.POST(verifyRequest({ mfaToken: token64, ...payload }));
    assert.equal(response.status, status); assert.equal(response.headers.get('set-cookie'), null); assert.equal(state.session, undefined);
  }
  globalThis.topDbPool = { query: mockDb({}, { totp: true }) };
  assert.equal((await verifyRoute.POST(verifyRequest({ mfaToken: token64, code: '12345' }))).status, 400);
});
test('a valid recovery code completes login and reports how many remain', async () => {
  const state = {};
  globalThis.topDbPool = { query: mockDb(state) };
  const response = await verifyRoute.POST(verifyRequest({ mfaToken: token64, recoveryCode: 'ABCDE-FGHJK' }));
  assert.equal(response.status, 200); assert.equal((await response.json()).recoveryCodesLeft, 9); assert.ok(state.session);
});
test('mfa token must be well formed and an expired/exhausted challenge fails closed', async () => {
  globalThis.topDbPool = { query: async () => ({ rows: [] }) };
  assert.equal((await verifyRoute.POST(verifyRequest({ mfaToken: 'nope', code: '123456' }))).status, 401);
  assert.equal((await verifyRoute.POST(verifyRequest({ mfaToken: token64, code: '123456' }))).status, 401);
});
test('authenticator secrets are encrypted at rest (AES-GCM), tamper-evident, and fail closed without a key', () => {
  const stored = mfa.encryptSecret(SECRET);
  assert.ok(!stored.includes(SECRET)); assert.notEqual(stored, mfa.encryptSecret(SECRET)); assert.equal(mfa.decryptSecret(stored), SECRET);
  const parts = stored.split(':'); parts[3] = Buffer.from('tampered-ciphertext').toString('base64');
  assert.throws(() => mfa.decryptSecret(parts.join(':')));
  const saved = process.env.MFA_ENCRYPTION_KEY; delete process.env.MFA_ENCRYPTION_KEY;
  try { assert.throws(() => mfa.encryptSecret(SECRET), /MFA_ENCRYPTION_KEY/); } finally { process.env.MFA_ENCRYPTION_KEY = saved; }
});
test('TOTP accepts the current code, rejects bad format, and rejects steps at or before the last used one', () => {
  const code = generateSync({ secret: SECRET });
  const step = mfa.checkTotp(SECRET, code); assert.equal(typeof step, 'number');
  assert.equal(mfa.checkTotp(SECRET, code, step), null);
  assert.equal(mfa.checkTotp(SECRET, 'abcdef'), null); assert.equal(mfa.checkTotp(SECRET, '12345'), null);
});
test('recovery/setup codes are high-entropy, normalized and hashed per purpose', () => {
  const codes = mfa.generateRecoveryCodes();
  assert.equal(new Set(codes).size, 10); assert.ok(codes.every(code => /^[A-Z2-9]{5}-[A-Z2-9]{5}$/.test(code)));
  assert.match(mfa.generateSetupCode(), /^([A-Z2-9]{4}-){3}[A-Z2-9]{4}$/);
  assert.equal(mfa.hashCode('recovery', 'abcde-fghjk'), mfa.hashCode('recovery', 'ABCDEFGHJK'));
  assert.notEqual(mfa.hashCode('recovery', 'ABCDEFGHJK'), mfa.hashCode('setup', 'ABCDEFGHJK'));
});
test('login throttling denies an account before password verification', async () => {
  let queries = 0;
  globalThis.topDbPool = { query: async () => { queries++; return { rows: [{ attempts: 11 }] }; } };
  assert.equal((await login.POST(loginRequest())).status, 429); assert.equal(queries, 1);
});
test('development diagnostics reveal no schema and production diagnostics are absent', async () => {
  const { GET } = require('../src/app/api/test-db/route.ts');
  const previous = process.env.NODE_ENV;
  try {
    process.env.NODE_ENV = 'production';
    assert.equal((await GET(new NextRequest(`${origin}/api/test-db`))).status, 404);
    process.env.NODE_ENV = 'development';
    assert.equal((await GET(new NextRequest(`${origin}/api/test-db`))).status, 401);
  } finally { if (previous === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = previous; }
});
const codeOnly = (extra) => new NextRequest(`${origin}/api/auth/login`, { method: 'POST', headers: { origin, 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', ...extra }) });
/** Code-only login is off unless the server opts in; these tests run with it switched on. */
async function withCodeOnly(value, fn) {
  const previous = process.env.ADMIN_CODE_ONLY_LOGIN;
  if (value === undefined) delete process.env.ADMIN_CODE_ONLY_LOGIN; else process.env.ADMIN_CODE_ONLY_LOGIN = value;
  try { await fn(); } finally { if (previous === undefined) delete process.env.ADMIN_CODE_ONLY_LOGIN; else process.env.ADMIN_CODE_ONLY_LOGIN = previous; }
}
test('code-only login is off by default: a valid code without a password is refused before any DB access', async () => {
  for (const value of [undefined, '', 'false', '1', 'yes']) {
    await withCodeOnly(value, async () => {
      globalThis.topDbPool = { query: async () => { throw new Error('DB must not be queried'); } };
      const response = await login.POST(codeOnly({ code: generateSync({ secret: SECRET }) }));
      assert.equal(response.status, 400, `ADMIN_CODE_ONLY_LOGIN=${value}`);
      assert.equal((await response.json()).error, 'กรุณากรอกรหัสผ่าน');
      assert.equal(response.headers.get('set-cookie'), null);
    });
  }
});
test('the login page shows the code-only tab only when the server enables it', () => {
  const form = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', 'admin', 'login', 'login-form.tsx'), 'utf8');
  assert.match(form, /\{codeOnlyEnabled && \(\s*<div className="grid grid-cols-2[^"]*">\s*\{\(\[\[false, "รหัสผ่าน"\], \[true, "เลข 6 หลัก"\]\]/);
  const page = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', 'admin', 'login', 'page.tsx'), 'utf8');
  assert.match(page, /codeOnlyEnabled=\{codeOnlyLoginEnabled\(\)\}/);
  assert.match(page, /dynamic = "force-dynamic"/);
});
test('code-only login: a valid authenticator code signs in without a password', () => withCodeOnly('true', async () => {
  const state = { hash: await hashPassword('correct-test-password') };
  globalThis.topDbPool = { query: mockDb(state, { totp: true }) };
  const response = await login.POST(codeOnly({ code: generateSync({ secret: SECRET }) }));
  assert.equal(response.status, 200); assert.ok(state.session);
}));
test('code-only login: missing/wrong/replayed code, recovery code, or an account without 2FA all fail identically', () => withCodeOnly('true', async () => {
  const state = { hash: await hashPassword('correct-test-password') };
  globalThis.topDbPool = { query: mockDb(state, { totp: true }) };
  const good = generateSync({ secret: SECRET });
  const bodies = [{}, { code: '000000' }, { recoveryCode: 'ABCDE-FGHJK' }, { code: good, recoveryCode: 'ABCDE-FGHJK' }];
  for (const body of bodies) { const r = await login.POST(codeOnly(body)); assert.equal(r.status, 401); assert.equal((await r.json()).error, 'ชื่อผู้ใช้ รหัสผ่าน หรือ Authenticator code ไม่ถูกต้อง'); }
  globalThis.topDbPool = { query: mockDb(state, { totp: false }) };
  assert.equal((await login.POST(codeOnly({ code: good }))).status, 401);
  globalThis.topDbPool = { query: mockDb({ hash: state.hash }, { totp: true, stepFresh: false }) };
  assert.equal((await login.POST(codeOnly({ code: good }))).status, 401);
  assert.equal(state.session, undefined);
}));
