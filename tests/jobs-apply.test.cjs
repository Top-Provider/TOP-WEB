const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const nodemailer = require("nodemailer");
const { NextRequest } = require("next/server");
const jobsApply = require("../src/app/api/jobs/apply/route.ts");

const origin = "http://localhost:3000";
const ENV_KEYS = [
  "HR_EMAIL", "TRUSTED_IP_HEADER", "SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "SMTP_FROM",
  "TURNSTILE_SECRET_KEY", "TURNSTILE_SITE_KEY", "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
];
const savedEnv = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));
const realCreateTransport = nodemailer.createTransport;
let sent;
let ipCounter = 0;

beforeEach(() => {
  for (const k of ENV_KEYS) delete process.env[k];
  Object.assign(process.env, {
    HR_EMAIL: "hr@example.com",
    TRUSTED_IP_HEADER: "cf-connecting-ip",
    SMTP_HOST: "smtp.example.com",
    SMTP_PORT: "465",
    SMTP_USER: "user@example.com",
    SMTP_PASS: "not-a-real-password",
  });
  sent = [];
  nodemailer.createTransport = () => ({ sendMail: async (message) => { sent.push(message); return {}; } });
});

afterEach(() => {
  nodemailer.createTransport = realCreateTransport;
  for (const [k, v] of Object.entries(savedEnv)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
});

const PDF = () => new File([Buffer.from("%PDF-1.4 test")], "cv.pdf", { type: "application/pdf" });
const JPEG = () => new File([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0])], "photo.jpg", { type: "image/jpeg" });

// Every request gets its own client IP so the per-IP limit never leaks between tests.
function applyRequest({ fields = {}, files = [], loadedAt = Date.now() - 10_000 } = {}) {
  const fd = new FormData();
  const values = {
    fullName: "ผู้สมัคร ทดสอบ",
    email: `applicant-${Math.random().toString(36).slice(2)}@example.com`,
    phone: "0800000000",
    position: "Developer",
    website: "",
    ...fields,
  };
  for (const [k, v] of Object.entries(values)) fd.append(k, v);
  if (loadedAt !== null) fd.append("formLoadedAt", String(loadedAt));
  for (const file of files) fd.append("files", file);
  ipCounter += 1;
  return new NextRequest(`${origin}/api/jobs/apply`, {
    method: "POST",
    headers: { origin, "cf-connecting-ip": `203.0.113.${ipCounter}` },
    body: fd,
  });
}

test("a filled honeypot looks successful to the bot but sends nothing", async () => {
  const res = await jobsApply.POST(applyRequest({ fields: { website: "http://spam.example" } }));
  assert.equal(res.status, 200);
  assert.equal((await res.json()).success, true);
  assert.equal(sent.length, 0);
});

test("a form submitted faster than a human can fill it is refused", async () => {
  const res = await jobsApply.POST(applyRequest({ loadedAt: Date.now() - 300 }));
  assert.equal(res.status, 429);
  assert.equal(sent.length, 0);
});

test("a request from another origin is refused", async () => {
  const req = applyRequest();
  const forged = new NextRequest(req.url, { method: "POST", headers: { origin: "https://evil.example" }, body: await req.formData() });
  const res = await jobsApply.POST(forged);
  assert.equal(res.status, 403);
  assert.equal(sent.length, 0);
});

test("missing or malformed fields are rejected before any mail is sent", async () => {
  const badEmail = await jobsApply.POST(applyRequest({ fields: { email: "not-an-email" } }));
  assert.equal(badEmail.status, 400);
  const noName = await jobsApply.POST(applyRequest({ fields: { fullName: "   " } }));
  assert.equal(noName.status, 400);
  assert.equal(sent.length, 0);
});

test("only real PDF and JPEG files are accepted", async () => {
  const exe = await jobsApply.POST(applyRequest({ files: [new File([Buffer.from("MZ")], "cv.exe")] }));
  assert.equal(exe.status, 400);

  const fakeJpeg = await jobsApply.POST(applyRequest({ files: [new File([Buffer.from("<script>alert(1)</script>")], "cv.jpg", { type: "image/jpeg" })] }));
  assert.equal(fakeJpeg.status, 400, "a .jpg name does not make the content a JPEG");

  const fakePdf = await jobsApply.POST(applyRequest({ files: [new File([Buffer.from("not a pdf")], "cv.pdf", { type: "application/pdf" })] }));
  assert.equal(fakePdf.status, 400);
  assert.equal(sent.length, 0);
});

test("file count and size limits are enforced", async () => {
  const tooMany = await jobsApply.POST(applyRequest({ files: [PDF(), PDF(), PDF(), PDF()] }));
  assert.equal(tooMany.status, 400);

  const big = Buffer.concat([Buffer.from("%PDF-1.4 "), Buffer.alloc(5 * 1024 * 1024)]);
  const tooBig = await jobsApply.POST(applyRequest({ files: [new File([big], "big.pdf", { type: "application/pdf" })] }));
  assert.equal(tooBig.status, 400);
  assert.equal(sent.length, 0);
});

test("a valid application is mailed to HR with attachments, reply-to, and escaped HTML", async () => {
  const res = await jobsApply.POST(applyRequest({
    fields: { fullName: "<script>alert(1)</script>", email: "candidate@example.com", notes: "<img src=x onerror=alert(1)>" },
    files: [PDF(), JPEG()],
  }));
  assert.equal(res.status, 200);
  assert.equal(sent.length, 1);
  const mail = sent[0];
  assert.equal(mail.to, "hr@example.com");
  assert.equal(mail.replyTo, "candidate@example.com");
  assert.equal(mail.attachments.length, 2);
  assert.ok(!mail.html.includes("<script>"), "applicant text must be HTML-escaped");
  assert.ok(!mail.html.includes("<img src=x"), "notes must be HTML-escaped");
  assert.ok(!/[\r\n]/.test(mail.subject), "subject cannot be split into extra headers");
});

test("line breaks in the name or position cannot inject mail headers", async () => {
  const res = await jobsApply.POST(applyRequest({ fields: { fullName: "Eve\r\nBcc: victim@example.com", position: "Dev\nX-Evil: 1" } }));
  assert.equal(res.status, 200);
  assert.ok(!/[\r\n]/.test(sent[0].subject));
});

test("the same email address can only apply three times per window", async () => {
  const email = "repeat@example.com";
  for (let i = 0; i < 3; i += 1) {
    const ok = await jobsApply.POST(applyRequest({ fields: { email } }));
    assert.equal(ok.status, 200);
  }
  const blocked = await jobsApply.POST(applyRequest({ fields: { email } }));
  assert.equal(blocked.status, 429);
  assert.equal(sent.length, 3);
});

test("one client IP is limited to five applications per window", async () => {
  const headers = { origin, "cf-connecting-ip": "198.51.100.77" };
  const make = () => {
    const req = applyRequest();
    return req.formData().then((body) => new NextRequest(req.url, { method: "POST", headers, body }));
  };
  const statuses = [];
  for (let i = 0; i < 6; i += 1) statuses.push((await jobsApply.POST(await make())).status);
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429]);
});
