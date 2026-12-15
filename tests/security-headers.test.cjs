const { test } = require("node:test");
const assert = require("node:assert/strict");
const { getSecurityHeaders, buildContentSecurityPolicy } = require("../src/lib/security-headers.ts");
const { resolveRequestOrigin } = require("../src/lib/request-origin.ts");

test("getSecurityHeaders sets baseline security headers and enables HSTS only in production", () => {
  const prodHeaders = Object.fromEntries(
    getSecurityHeaders(true).map((h) => [h.key, h.value])
  );
  assert.equal(prodHeaders["X-Content-Type-Options"], "nosniff");
  assert.equal(prodHeaders["X-Frame-Options"], "SAMEORIGIN");
  assert.equal(prodHeaders["Referrer-Policy"], "strict-origin-when-cross-origin");
  assert.equal(prodHeaders["Cross-Origin-Opener-Policy"], "same-origin");
  assert.equal(prodHeaders["Strict-Transport-Security"], "max-age=31536000; includeSubDomains");
  assert.ok(prodHeaders["Content-Security-Policy"].includes("object-src 'none'"));
  assert.ok(prodHeaders["Content-Security-Policy"].includes("https://www.youtube.com"));
  assert.ok(!prodHeaders["Content-Security-Policy"].includes("'unsafe-eval'"));

  const devHeaders = Object.fromEntries(
    getSecurityHeaders(false).map((h) => [h.key, h.value])
  );
  assert.equal(devHeaders["Strict-Transport-Security"], undefined);
  assert.ok(buildContentSecurityPolicy(true).includes("'unsafe-eval'"));
});

test("resolveRequestOrigin rejects malformed or userinfo-spoofed forwarded hosts", () => {
  const safe = resolveRequestOrigin(
    "http://localhost:3000/api/product-image/1",
    new Headers({ "x-forwarded-host": "evil.com@topprovider.co.th", "x-forwarded-proto": "https" })
  );
  assert.equal(safe, "http://localhost:3000");

  const valid = resolveRequestOrigin(
    "http://localhost:3000/api/product-image/1",
    new Headers({ "x-forwarded-host": "topprovider.co.th", "x-forwarded-proto": "https" })
  );
  assert.equal(valid, "https://topprovider.co.th");
});
