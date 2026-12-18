export interface SecurityHeaderEntry {
  key: string;
  value: string;
}

/**
 * Builds Content-Security-Policy tailored to TOP-WEB (Next.js, Google Fonts, YouTube embeds, base64/external images).
 */
export function buildContentSecurityPolicy(isDev: boolean): string {
  // challenges.cloudflare.com: Turnstile human check on the job application form (script + its iframe).
  const turnstile = "https://challenges.cloudflare.com";
  // Cloudflare injects its Web Analytics beacon at the edge; without this the browser blocks it and logs a CSP error
  // in the console, which costs Lighthouse "Best Practices" points.
  const cfAnalytics = "https://static.cloudflareinsights.com";
  const scriptSrc = isDev
    ? `'self' 'unsafe-inline' 'unsafe-eval' ${turnstile} ${cfAnalytics}`
    : `'self' 'unsafe-inline' ${turnstile} ${cfAnalytics}`;
  const connectSrc = isDev ? "'self' ws: wss: https://cloudflareinsights.com" : "'self' https://cloudflareinsights.com";

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'self'",
    "form-action 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob: https:",
    `frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com ${turnstile}`,
    `connect-src ${connectSrc}`,
  ].join("; ");
}

/**
 * Returns baseline HTTP security headers for all Next.js routes.
 */
export function getSecurityHeaders(isProduction: boolean): SecurityHeaderEntry[] {
  const headers: SecurityHeaderEntry[] = [
    {
      key: "Content-Security-Policy",
      value: buildContentSecurityPolicy(!isProduction),
    },
    {
      key: "X-Content-Type-Options",
      value: "nosniff",
    },
    {
      key: "X-Frame-Options",
      value: "SAMEORIGIN",
    },
    {
      key: "Referrer-Policy",
      value: "strict-origin-when-cross-origin",
    },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
    },
    {
      key: "X-DNS-Prefetch-Control",
      value: "off",
    },
    {
      key: "Cross-Origin-Opener-Policy",
      value: "same-origin",
    },
  ];

  if (isProduction) {
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=31536000; includeSubDomains",
    });
  }

  return headers;
}

/**
 * Uploaded images are untrusted: an SVG can carry <script>. Opened directly from our origin it would run with the
 * visitor's admin cookie, so these responses get a sandboxed, script-free CSP. <img src> rendering is unaffected.
 */
export const UPLOADED_IMAGE_CSP = "default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox";

/** Every route that serves uploaded images through imageResponse(). A test keeps this in sync with src/app/api. */
export const UPLOADED_IMAGE_ROUTES = [
  "activity-image",
  "customer-image",
  "partner-image",
  "product-image",
  "software-image",
  "team-image",
  "topic-image",
];

/**
 * next.config headers() rules for the image routes. They must come after the site-wide "/:path*" rule:
 * when two rules set the same key, Next keeps the later one, and a CSP set inside a route handler is overridden.
 */
export function uploadedImageHeaderRules() {
  return [
    {
      source: `/api/:kind(${UPLOADED_IMAGE_ROUTES.join("|")})/:path*`,
      headers: [{ key: "Content-Security-Policy", value: UPLOADED_IMAGE_CSP }],
    },
  ];
}
