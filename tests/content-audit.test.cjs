const { test, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { NextRequest } = require("next/server");
const { SESSION_COOKIE } = require("../src/lib/admin-auth.ts");
const { pgWrite } = require("../src/lib/db.ts");
const { auditContent } = require("../src/lib/audit.ts");
// revalidatePath needs a running Next server; outside one it throws, so the routes under test get a no-op.
require("next/cache").revalidatePath = () => {};
const save = require("../src/app/api/admin/save/route.ts");
const adminJobs = require("../src/app/api/admin/jobs/route.ts");

const origin = "http://localhost:3000";
const savedOrigin = process.env.APP_ORIGIN;

afterEach(() => {
  delete globalThis.topDbPool;
  if (savedOrigin === undefined) delete process.env.APP_ORIGIN;
  else process.env.APP_ORIGIN = savedOrigin;
});

/**
 * Fake pool. Session lookups return `account`; audit inserts are collected; every other statement
 * (including those run on a transaction client) goes to `onWrite`.
 */
function fakeDb(account, onWrite = () => ({ rows: [], rowCount: 0 })) {
  const audits = [];
  const writes = [];
  const run = async (sql, values) => {
    if (/FROM admin_sessions s/.test(sql)) return { rows: account ? [account] : [] };
    if (/INSERT INTO admin_audit_log/.test(sql)) { audits.push(values); return { rows: [] }; }
    if (/^(BEGIN|COMMIT|ROLLBACK)$/.test(sql)) { writes.push(sql); return { rows: [] }; }
    writes.push(sql);
    return onWrite(sql, values);
  };
  globalThis.topDbPool = { query: run, connect: async () => ({ query: run, release() {} }) };
  return { audits, writes };
}

const hr = { id: 5, username: "hr.somsri", role: "hr", org_name: null };

function adminRequest(url, method, body) {
  process.env.APP_ORIGIN = origin;
  return new NextRequest(`${origin}${url}`, {
    method,
    headers: { origin, "Content-Type": "application/json", cookie: `${SESSION_COOKIE}=${"b".repeat(64)}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

test("save API refuses condition-based or id-less update/delete, so one request cannot wipe a table", async () => {
  const db = fakeDb(hr);
  const cases = [
    { table: "TB_USERS", action: "delete", match: { is_active: true } },
    { table: "TB_USERS", action: "update", match: { department: "IT" }, data: { is_active: false } },
    { table: "TB_USERS", action: "delete", id: "1", idColumn: "department" },
    { table: "TB_USERS", action: "delete" },
    { table: "TB_ACTIVITIES", action: "update", data: { title: "x" } },
  ];
  for (const body of cases) {
    const res = await save.POST(adminRequest("/api/admin/save", "POST", body));
    assert.equal(res.status, 400, JSON.stringify(body));
  }
  assert.deepEqual(db.writes, [], "nothing reached the database");
});

test("HR may not bulk-overwrite rows with upsert", async () => {
  const db = fakeDb(hr);
  const res = await save.POST(adminRequest("/api/admin/save", "POST", {
    table: "TB_USERS", action: "upsert", data: [{ id: 1, first_name_th: "x" }, { id: 2, first_name_th: "y" }],
  }));
  assert.equal(res.status, 403);
  assert.deepEqual(db.writes, []);
});

test("deleting one person by id works and is recorded with who, what and the person's name", async () => {
  const db = fakeDb(hr, (sql) => /^DELETE/.test(sql)
    ? { rows: [{ id: 12, first_name_th: "สมชาย", last_name_th: "ใจดี", phone: "0812345678" }], rowCount: 1 }
    : { rows: [], rowCount: 0 });
  const res = await save.POST(adminRequest("/api/admin/save", "POST", { table: "TB_USERS", action: "delete", id: 12 }));
  assert.equal(res.status, 200);
  assert.ok(db.writes.some((sql) => /DELETE FROM public\."TB_USERS"\s+WHERE "id" = \$1/.test(sql)));
  assert.equal(db.audits.length, 1);
  const [actorId, actorName, action, target, detail] = db.audits[0];
  assert.deepEqual([actorId, actorName, action, target], [5, "hr.somsri", "content.delete", "TB_USERS#12"]);
  assert.deepEqual(JSON.parse(detail), { name: "สมชาย ใจดี" });
  assert.doesNotMatch(detail, /0812345678/, "field values such as phone numbers are not copied into the log");
});

test("pgWrite rolls back an update or delete that would touch more than one row", async () => {
  const db = fakeDb(null, (sql) => /^DELETE/.test(sql) ? { rows: [{ id: 1 }, { id: 2 }], rowCount: 2 } : { rows: [], rowCount: 0 });
  await assert.rejects(pgWrite("TB_USERS", "delete", undefined, { department: "IT" }), (e) => e.status === 400);
  assert.ok(db.writes.includes("ROLLBACK"));
  assert.ok(!db.writes.includes("COMMIT"));
});

test("routes with their own SQL (jobs) also record deletes", async () => {
  const db = fakeDb(hr, (sql) => /^DELETE FROM public\."TB_JOBS"/.test(sql)
    ? { rows: [{ id: 9, title: "IT Support" }], rowCount: 1 }
    : { rows: [], rowCount: 0 });
  const res = await adminJobs.DELETE(adminRequest("/api/admin/jobs?id=9", "DELETE"));
  assert.equal(res.status, 200);
  assert.equal(db.audits.length, 1);
  assert.deepEqual(db.audits[0].slice(2, 4), ["content.delete", "TB_JOBS#9"]);
  assert.deepEqual(JSON.parse(db.audits[0][4]), { name: "IT Support" });
});

test("bulk inserts are logged as one event with the count and ids", async () => {
  const db = fakeDb(null);
  const req = new Request(`${origin}/x`);
  await auditContent(req, { id: 1, username: "admin" }, "create", "TB_PARTNERS", [{ id: 3, name: "A" }, { id: 4, name: "B" }]);
  const [, , action, target, detail] = db.audits[0];
  assert.equal(action, "content.create");
  assert.equal(target, "TB_PARTNERS");
  assert.deepEqual(JSON.parse(detail), { count: 2, ids: "3,4" });
});

test("every content route that writes data records it, and the audit page has a label for each action", () => {
  const api = path.join(__dirname, "..", "src", "app", "api");
  const routes = [
    "activities/route.ts", "activities/[id]/route.ts", "admin/brands/route.ts", "admin/categories/route.ts",
    "admin/customers/route.ts", "admin/job-templates/route.ts", "admin/jobs/route.ts", "admin/partners/route.ts",
    "admin/program-options/route.ts", "admin/save/route.ts",
  ];
  const actions = new Set();
  for (const rel of routes) {
    const src = fs.readFileSync(path.join(api, rel), "utf8");
    const writers = (src.match(/export async function (POST|PUT|PATCH|DELETE)\b/g) || []).length;
    const audited = (src.match(/await auditContent\(/g) || []).length;
    assert.ok(audited >= writers, `${rel}: ${writers} write handlers but ${audited} auditContent calls`);
    for (const m of src.matchAll(/auditContent\(req, user, "(\w+)"/g)) actions.add(m[1]);
  }
  actions.add("update"); // save route passes the action through
  const page = fs.readFileSync(path.join(__dirname, "..", "src", "app", "admin", "audit", "page.tsx"), "utf8");
  for (const a of actions) assert.match(page, new RegExp(`"content\\.${a}"`), `missing label for content.${a}`);
});
