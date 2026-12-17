const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { NextRequest } = require('next/server');
const seo = require('../src/lib/seo.ts');
const route = require('../src/app/api/admin/seo/route.ts');
const origin = 'http://localhost:3000';
const TOKEN = 'e'.repeat(64);
afterEach(() => { delete globalThis.topDbPool; });

const req = (method, body, cookie = true) => new NextRequest(`${origin}/api/admin/seo`, { method, headers: { origin, 'Content-Type': 'application/json', ...(cookie ? { cookie: `top_admin_session=${TOKEN}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
const dbAs = (role, log = []) => { globalThis.topDbPool = { query: async (sql, values) => {
  log.push([sql, values]);
  if (sql.includes('FROM admin_sessions')) return { rows: [{ id: 1, username: 'a@x.co', role }] };
  return { rows: [] };
} }; return log; };

test('code defaults are used when nothing is saved, and an override replaces only the fields that are set', () => {
  const def = seo.findSeoPage('/jobs');
  const plain = seo.buildSeoMetadata(def, null);
  assert.equal(plain.title, def.title); assert.equal(plain.description, def.description); assert.equal(plain.robots, undefined);
  const merged = seo.buildSeoMetadata(def, { path: '/jobs', title: ' งานใหม่ ', description: null, keywords: 'a, b ,,c', og_image: 'https://cdn.example.com/x.jpg', no_index: false });
  assert.equal(merged.title, 'งานใหม่'); assert.equal(merged.description, def.description);
  assert.deepEqual(merged.keywords, ['a', 'b', 'c']);
  assert.equal(merged.openGraph.images[0].url, 'https://cdn.example.com/x.jpg'); assert.equal(merged.alternates.canonical, '/jobs');
  assert.deepEqual(seo.buildSeoMetadata(def, { path: '/jobs', title: null, description: null, keywords: null, og_image: null, no_index: true }).robots, { index: false, follow: false });
});
test('every software program has an editable SEO entry, and metadata falls back to defaults when the database is down', async () => {
  const { STATIC_SOFTWARE_SOLUTIONS } = require('../src/lib/software-programs.ts');
  for (const p of STATIC_SOFTWARE_SOLUTIONS) assert.ok(seo.findSeoPage(`/solutions/software/${p.id}`));
  globalThis.topDbPool = { query: async () => { throw new Error('db down'); } };
  assert.equal((await seo.seoMetadata('/products')).title, seo.findSeoPage('/products').title);
  assert.deepEqual(await seo.seoMetadata('/not-registered'), {});
  assert.equal((await seo.listSeoOverrides()).size, 0);
});
test('only admins can read or change SEO; HR and anonymous are refused', async () => {
  dbAs('hr'); assert.equal((await route.GET(req('GET'))).status, 403);
  assert.equal((await route.PUT(req('PUT', { path: '/jobs', title: 'x' }))).status, 403);
  globalThis.topDbPool = { query: async () => ({ rows: [] }) };
  assert.equal((await route.GET(req('GET', null, false))).status, 401);
});
test('saving validates the page and the image link, upserts, audits, and an all-empty save resets to defaults', async () => {
  let log = dbAs('admin');
  assert.equal((await route.PUT(req('PUT', { path: '/admin', label: 'x', isNew: true }))).status, 400);
  assert.equal((await route.PUT(req('PUT', { path: '/api/x', label: 'x', isNew: true }))).status, 400);
  assert.equal((await route.PUT(req('PUT', { path: '/never-added', title: 'x' }))).status, 404);
  assert.equal((await route.PUT(req('PUT', { path: '/jobs', ogImage: 'javascript:alert(1)' }))).status, 400);
  assert.equal((await route.PUT(req('PUT', { path: '/jobs', ogImage: 'http://insecure.example/x.jpg' }))).status, 400);
  assert.equal((await route.PUT(req('PUT', { path: '/jobs', ogImage: '//evil.example/x.jpg' }))).status, 400);
  assert.equal((await route.PUT(req('PUT', { path: '/jobs', title: 'x'.repeat(121) }))).status, 400);
  assert.equal((await route.PUT(req('PUT', { path: '/jobs', title: 'x', extra: 1 }))).status, 400);
  assert.ok(!log.some(([sql]) => sql.startsWith('INSERT INTO seo_pages')));
  const ok = await route.PUT(req('PUT', { path: '/jobs', title: ' ร่วมงานกับเรา ', description: 'd', ogImage: '/images/logo.png' }));
  assert.equal(ok.status, 200);
  const insert = log.find(([sql]) => sql.startsWith('INSERT INTO seo_pages'));
  assert.deepEqual(insert[1].slice(0, 6), ['/jobs', 'ร่วมงานกับเรา', 'd', null, '/images/logo.png', false]);
  assert.ok(log.some(([sql, v]) => sql.startsWith('INSERT INTO admin_audit_log') && v[2] === 'seo.update'));
  log = dbAs('admin');
  assert.equal((await route.PUT(req('PUT', { path: '/jobs' }))).status, 200);
  assert.ok(log.some(([sql]) => sql.startsWith('DELETE FROM seo_pages')) && !log.some(([sql]) => sql.startsWith('INSERT INTO seo_pages')));
});
test('GET lists every page with defaults and DELETE needs a known path', async () => {
  dbAs('admin');
  const body = await (await route.GET(req('GET'))).json();
  assert.equal(body.pages.length, seo.SEO_PAGES.length); assert.equal(body.pages[0].override, null);
  assert.equal((await route.DELETE(req('DELETE', { path: '/nope' }))).status, 404);
  assert.equal((await route.DELETE(req('DELETE', { path: '/jobs' }))).status, 200);
});
test('custom entries: create needs a label and a safe new path; edit and delete only touch custom rows', async () => {
  let log = dbAs('admin');
  assert.equal((await route.PUT(req('PUT', { path: 'no-slash', label: 'x', isNew: true }))).status, 400);
  assert.equal((await route.PUT(req('PUT', { path: '/has space', label: 'x', isNew: true }))).status, 400);
  assert.equal((await route.PUT(req('PUT', { path: '/promo', isNew: true }))).status, 400);
  assert.equal((await route.PUT(req('PUT', { path: '/jobs', label: 'x', isNew: true }))).status, 409);
  const ok = await route.PUT(req('PUT', { path: '/promo', label: 'โปรโมชัน', isNew: true, title: 'โปรโมชัน', noIndex: false }));
  assert.equal(ok.status, 200);
  const insert = log.find(([sql]) => sql.includes('is_custom') && sql.startsWith('INSERT INTO seo_pages'));
  assert.equal(insert[1][0], '/promo'); assert.equal(insert[1][7], 'โปรโมชัน');
  assert.ok(log.some(([sql, v]) => sql.startsWith('INSERT INTO admin_audit_log') && v[2] === 'seo.create'));
  globalThis.topDbPool = { query: async (sql) => sql.includes('FROM admin_sessions') ? { rows: [{ id: 1, username: 'a@x.co', role: 'admin' }] } : sql.startsWith('SELECT is_custom') ? { rows: [{ is_custom: true }] } : { rows: [] } };
  assert.equal((await route.PUT(req('PUT', { path: '/promo', title: 'ใหม่' }))).status, 200);
  assert.equal((await route.PUT(req('PUT', { path: '/promo', label: 'x', isNew: true }))).status, 409);
  log = dbAs('admin');
  assert.equal((await route.DELETE(req('DELETE', { path: '/promo' }))).status, 404);
  globalThis.topDbPool = { query: async (sql) => sql.includes('FROM admin_sessions') ? { rows: [{ id: 1, username: 'a@x.co', role: 'admin' }] } : sql.startsWith('DELETE FROM seo_pages') ? { rows: [{ path: '/promo' }] } : { rows: [] } };
  assert.equal((await route.DELETE(req('DELETE', { path: '/promo' }))).status, 200);
});
test('a custom entry shapes metadata for its own path', async () => {
  globalThis.topDbPool = { query: async () => ({ rows: [{ path: '/promo', title: null, description: 'ลดราคา', keywords: null, og_image: null, no_index: false, label: 'โปรโมชัน', is_custom: true }] }) };
  const meta = await seo.seoMetadata('/promo');
  assert.equal(meta.title, 'โปรโมชัน | TOP PROVIDER SYSTEM GROUP'); assert.equal(meta.description, 'ลดราคา'); assert.equal(meta.alternates.canonical, '/promo');
});
test('every built-in page has default keywords, and an admin value replaces them', () => {
  for (const page of seo.SEO_PAGES) assert.ok(page.keywords && page.keywords.length <= 300 && page.keywords.includes('TOP PROVIDER'), page.path);
  const def = seo.findSeoPage('/jobs');
  assert.ok(seo.buildSeoMetadata(def, null).keywords.includes('สมัครงาน'));
  assert.deepEqual(seo.buildSeoMetadata(def, { path: '/jobs', title: null, description: null, keywords: 'x, y', og_image: null, no_index: false }).keywords, ['x', 'y']);
});
