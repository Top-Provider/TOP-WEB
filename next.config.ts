import type { NextConfig } from "next";
import { getSecurityHeaders, uploadedImageHeaderRules } from "./src/lib/security-headers";

const extraDevOrigins = (process.env.ALLOWED_DEV_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  output: "standalone",
  compress: true,
  reactStrictMode: true,
  poweredByHeader: false,
  allowedDevOrigins: [
    "localhost",
    "127.0.0.1",
    "topprovider.co.th",
    "*.topprovider.co.th",
    ...extraDevOrigins,
  ],
  images: {
    // WebP only: AVIF encodes several times slower on the CPU-limited server, which made first views of each image crawl.
    formats: ["image/webp"],
    // 75 is the default; 85 is used for diagrams and screenshots where small text must stay sharp.
    qualities: [75, 85],
    // Keep optimized images for a week so repeat visits never re-encode (default is only 4 hours).
    minimumCacheTTL: 60 * 60 * 24 * 7,
    // Local images the optimizer may serve. /api/* image routes carry a ?v=hash cache-buster, so any query is allowed there.
    localPatterns: [
      { pathname: "/images/**", search: "" },
      { pathname: "/assets/**", search: "" },
      { pathname: "/api/**" },
    ],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "**.supabase.co" },
    ],
  },
  async headers() {
    return [
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:path*",
        headers: getSecurityHeaders(process.env.NODE_ENV === "production"),
      },
      // Must stay after "/:path*": the later rule wins, and it swaps in the sandboxed CSP for uploaded images.
      ...uploadedImageHeaderRules(),
    ];
  },
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.module.rules.push({
        test: /\.(tsx|jsx|ts|js)$/,
        exclude: /node_modules/,
        use: [
          {
            loader: "@locator/webpack-loader",
            options: {
              env: "development",
            },
          },
        ],
      });
    }
    return config;
  },
};

export default nextConfig;
