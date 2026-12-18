const { test, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { NextRequest } = require("next/server");
const { imageResponse } = require("../src/lib/image-response.ts");
const { readJsonLimited, readFormDataLimited } = require("../src/lib/request-body.ts");
const { attachmentFilename } = require("../src/lib/job-attachments.ts");
const { hashToken } = require("../src/lib/password.ts");
const mfa = require("../src/lib/mfa.ts");
const jobsApply = require("../src/app/api/jobs/apply/route.ts");
const teamImage = require("../src/app/api/team-image/[id]/route.ts");
const softwareImage = require("../src/app/api/software-image/[id]/route.ts");
const products = require("../src/app/api/products/route.ts");
const login = require("../src/app/api/auth/login/route.ts");

const origin = "http://localhost:3000";
const savedEnv = { HR_EMAIL: process.env.HR_EMAIL, TRUSTED_IP_HEADER: process.env.TRUSTED_IP_HEADER };

afterEach(() => {
  delete globalThis.topDbPool;
  for (const [k, v] of Object.entries(savedEnv)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
});

const b64 = (s) => Buffer.from(s).toString("base64");

test("uploaded SVG is sandboxed and downloaded, never rendered as a page on our origin", () => {
  const svg = imageResponse(`data:image/svg+xml;base64,${b64("<svg><script>alert(1)</script></svg>")}`, `${origin}/api/x`, "/f.png");
  assert.equal(svg.headers.get("content-type"), "image/svg+xml");
  assert.match(svg.headers.get("content-security-policy"), /sandbox/);
  assert.match(svg.headers.get("content-security-policy"), /default-src 'none'/);
  assert.match(svg.headers.get("content-disposition"), /^attachment/);

  const png = imageResponse(`data:image/png;base64,${b64("png")}`, `${origin}/api/x`, "/f.png");
  assert.match(png.headers.get("content-security-policy"), /sandbox/);
  assert.equal(png.headers.get("content-disposition"), null, "raster images still display inline");
});

test("body readers refuse oversized bodies before buffering them", async () => {
  const big = "x".repeat(20_000);
  const declared = new Request(`${origin}/x`, { method: "POST", body: JSON.stringify({ big }) });
  await assert.rejects(readJsonLimited(declared, 1000), (e) => e.status === 413);

  // No Content-Length (chunked): the stream itself is cut off at the limit.
  const stream = new ReadableStream({ start(c) { for (let i = 0; i < 50; i++) c.enqueue(new TextEncoder().encode("y".repeat(1000))); c.close(); } });
  const chunked = new Request(`${origin}/x`, { method: "POST", body: stream, duplex: "half" });
  await assert.rejects(readJsonLimited(chunked, 10_000), (e) => e.status === 413);

  const ok = new Request(`${origin}/x`, { method: "POST", body: JSON.stringify({ a: 1 }) });
  assert.deepEqual(await readJsonLimited(ok), { a: 1 });

  const fd = new FormData();
  fd.append("name", "ทดสอบ");
  const form = await readFormDataLimited(new Request(`${origin}/x`, { method: "POST", body: fd }), 10_000);
  assert.equal(form.get("name"), "ทดสอบ");
});

test("login rejects an oversized body with 413 without touching the database", async () => {
  globalThis.topDbPool = { query: async () => { throw new Error("DB must not be queried"); } };
  const res = await login.POST(new NextRequest(`${origin}/api/auth/login`, {
    method: "POST",
    headers: { origin, "Content-Type": "application/json" },
    body: JSON.stringify({ username: "admin", password: "x".repeat(100_000) }),
  }));
  assert.equal(res.status, 413);
});

test("attachment names come from the verified type, so truncation or tricks cannot change the extension", () => {
  assert.equal(attachmentFilename(`${"A".repeat(200)}.html.pdf`, "application/pdf", 0).endsWith(".pdf"), true);
  assert.ok(!attachmentFilename(`${"A".repeat(200)}.html.pdf`, "application/pdf", 0).includes(".html"));
  assert.equal(attachmentFilename("resume.jpeg", "image/jpeg", 0), "resume.jpg");
  assert.equal(attachmentFilename("cv‮fdp.exe.pdf", "application/pdf", 0), "cv_fdp_exe.pdf");
  assert.equal(attachmentFilename("../../.pdf", "application/pdf", 1), "attachment-2.pdf");
  assert.equal(attachmentFilename("ใบสมัคร นายเอ.pdf", "application/pdf", 0), "ใบสมัคร นายเอ.pdf");
});

function applyRequest({ ip, xff, loadedAt = Date.now() - 10_000, website = "" } = {}) {
  const fd = new FormData();
  fd.append("fullName", "ผู้สมัคร ทดสอบ");
  fd.append("email", `applicant-${Math.random()}@example.com`);
  fd.append("phone", "0800000000");
  fd.append("position", "Developer");
  fd.append("website", website);
  if (loadedAt !== null) fd.append("formLoadedAt", String(loadedAt));
  const headers = { origin };
  if (ip) headers["cf-connecting-ip"] = ip;
  if (xff) headers["x-forwarded-for"] = xff;
  return new NextRequest(`${origin}/api/jobs/apply`, { method: "POST", headers, body: fd });
}

test("job applications are refused when HR_EMAIL is unset, and no personal mailbox is exposed", async () => {
  delete process.env.HR_EMAIL;
  const res = await jobsApply.POST(applyRequest({ ip: "198.51.100.1" }));
  assert.equal(res.status, 503);
  const body = await res.json();
  assert.ok(!/gmail/i.test(body.error));
  assert.match(body.error, /hr@topprovider\.co\.th/);
});

test("job applications without a form timestamp are rejected as scripted", async () => {
  process.env.HR_EMAIL = "hr@example.com";
  process.env.TRUSTED_IP_HEADER = "cf-connecting-ip";
  const res = await jobsApply.POST(applyRequest({ ip: "198.51.100.2", loadedAt: null }));
  assert.equal(res.status, 429);
});

test("rotating X-Forwarded-For no longer escapes the per-IP limit", async () => {
  process.env.HR_EMAIL = "hr@example.com";
  process.env.TRUSTED_IP_HEADER = "cf-connecting-ip";
  // Missing timestamp makes each request fail after the IP check, so no mail is ever attempted.
  for (let i = 0; i < 5; i++) {
    const res = await jobsApply.POST(applyRequest({ ip: "198.51.100.3", xff: `10.0.0.${i}`, loadedAt: null }));
    assert.equal(res.status, 429);
    assert.doesNotMatch((await res.json()).error, /ส่งใบสมัครถี่เกินไป/);
  }
  const blocked = await jobsApply.POST(applyRequest({ ip: "198.51.100.3", xff: "10.0.0.99", loadedAt: null }));
  assert.equal(blocked.status, 429);
  assert.match((await blocked.json()).error, /ส่งใบสมัครถี่เกินไป/);
});

test("team-image only serves people the website shows, unless an admin asks", async () => {
  const calls = [];
  globalThis.topDbPool = { query: async (sql, values) => { calls.push({ sql, values }); return { rows: [] }; } };
  const res = await teamImage.GET(new NextRequest(`${origin}/api/team-image/7`), { params: Promise.resolve({ id: "7" }) });
  assert.equal(res.status, 404);
  assert.equal(calls.length, 1, "no session lookup without a cookie");
  assert.match(calls[0].sql, /show_on_home = true/);
  assert.match(calls[0].sql, /is_active = true/);
  assert.deepEqual(calls[0].values.slice(0, 2), ["7", false]);
  assert.ok(calls[0].values[2].includes("CEO"));
});

test("software-image hides unpublished programs from the public", async () => {
  const calls = [];
  globalThis.topDbPool = { query: async (sql, values) => { calls.push({ sql, values }); return { rows: [] }; } };
  const res = await softwareImage.GET(new NextRequest(`${origin}/api/software-image/3?field=architecture_image`), { params: Promise.resolve({ id: "3" }) });
  assert.equal(res.status, 404);
  assert.match(calls[0].sql, /is_active/);
  assert.match(calls[0].sql, /architecture_image/);
});

test("products errors do not leak database details", async () => {
  globalThis.topDbPool = { query: async () => { throw new Error('password authentication failed for user "claim" at db.internal:5432'); } };
  const res = await products.GET(new NextRequest(`${origin}/api/products`));
  assert.equal(res.status, 500);
  const body = await res.json();
  assert.equal(body.success, false);
  assert.doesNotMatch(JSON.stringify(body), /claim|5432|password/);
});

test("revokeOtherSessions deletes every session except the caller's", async () => {
  const calls = [];
  globalThis.topDbPool = { query: async (sql, values) => { calls.push({ sql, values }); return { rows: [], rowCount: 2 }; } };
  const token = "a".repeat(64);
  await mfa.revokeOtherSessions({ cookies: { get: () => ({ value: token }) } }, 4);
  assert.match(calls[0].sql, /DELETE FROM admin_sessions WHERE account_id = \$1 AND token_hash <> \$2/);
  assert.deepEqual(calls[0].values, [4, hashToken(token)]);
});

test("next.config gives every uploaded-image route the sandboxed CSP, after the site-wide rule", async () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const { UPLOADED_IMAGE_CSP, UPLOADED_IMAGE_ROUTES } = require("../src/lib/security-headers.ts");
  const nextConfig = require("../next.config.ts").default;
  const rules = await nextConfig.headers();
  const siteWide = rules.findIndex((r) => r.source === "/:path*");
  const imageRule = rules.findIndex((r) => r.headers.some((h) => h.value === UPLOADED_IMAGE_CSP));
  assert.ok(siteWide >= 0 && imageRule > siteWide, "image rule must come after /:path* so it wins");

  // Every route that calls imageResponse() must be listed, so a new image route cannot silently miss the sandbox.
  const apiDir = path.join(__dirname, "..", "src", "app", "api");
  const imageRoutes = fs.readdirSync(apiDir).filter((dir) => {
    const file = path.join(apiDir, dir, "[id]", "route.ts");
    return fs.existsSync(file) && fs.readFileSync(file, "utf8").includes("imageResponse(");
  });
  assert.ok(imageRoutes.length > 0);
  assert.deepEqual([...imageRoutes].sort(), [...UPLOADED_IMAGE_ROUTES].sort());
  for (const route of imageRoutes) assert.ok(rules[imageRule].source.includes(route));
});
