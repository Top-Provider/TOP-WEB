const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { NextRequest } = require('next/server');
const { hashPassword } = require('../src/lib/password.ts');
const { audit } = require('../src/lib/audit.ts');
const login = require('../src/app/api/auth/login/route.ts');
const auditRoute = require('../src/app/api/admin/audit/route.ts');
const origin = 'http://localhost:3000';
afterEach(() => { delete globalThis.topDbPool; delete process.env.TRUSTED_IP_HEADER; });
const post = (body) => new NextRequest(`${origin}/api/auth/login`, { method: 'POST', headers: { origin, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

test('a failed login is recorded without the password', async () => {
  const hash = await hashPassword('right-password-123');
  const rows = [];
  globalThis.topDbPool = { query: async (sql, values) => {
    if (sql.includes('RETURNING attempts')) return { rows: [{ attempts: 1 }] };
    if (sql.startsWith('SELECT id, password_hash')) return { rows: [{ id: 7, password_hash: hash, role: 'admin', is_active: true }] };
    if (sql.startsWith('INSERT INTO admin_audit_log')) rows.push(values);
    return { rows: [] };
  } };
  const response = await login.POST(post({ username: 'Boss@X.co', password: 'wrong-password-999' }));
  assert.equal(response.status, 401);
  assert.equal(rows.length, 1); assert.equal(rows[0][2], 'login.failed'); assert.equal(rows[0][3], 'boss@x.co');
  assert.ok(!JSON.stringify(rows).includes('wrong-password-999'));
});
test('audit is best-effort: a database error never breaks the audited operation', async () => {
  globalThis.topDbPool = { query: async () => { throw new Error('db down'); } };
  const originalError = console.error; console.error = () => {};
  try { await audit(new Request(`${origin}/x`), { action: 'login.failed', target: 'a' }); } finally { console.error = originalError; }
});
test('client IP is recorded only when a trusted proxy header is configured', async () => {
  const seen = [];
  globalThis.topDbPool = { query: async (sql, values) => { if (sql.startsWith('INSERT INTO admin_audit_log')) seen.push(values[5]); return { rows: [] }; } };
  const request = () => new Request(`${origin}/x`, { headers: { 'x-real-ip': '1.2.3.4', 'x-forwarded-for': '9.9.9.9' } });
  await audit(request(), { action: 'a' });
  process.env.TRUSTED_IP_HEADER = 'x-real-ip';
  await audit(request(), { action: 'a' });
  assert.deepEqual(seen, [null, '1.2.3.4']);
});
test('only admins can read the audit log', async () => {
  const request = (cookie) => new NextRequest(`${origin}/api/admin/audit`, { headers: cookie ? { cookie: 'top_admin_session=' + 'd'.repeat(64) } : {} });
  globalThis.topDbPool = { query: async () => ({ rows: [] }) };
  assert.equal((await auditRoute.GET(request(false))).status, 401);
  globalThis.topDbPool = { query: async () => ({ rows: [{ id: 2, username: 'hr@x.co', role: 'hr' }] }) };
  assert.equal((await auditRoute.GET(request(true))).status, 403);
});
