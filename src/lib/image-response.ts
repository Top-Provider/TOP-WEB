import { NextResponse } from "next/server";
import { HeaderLookup, resolveRequestOrigin } from "@/lib/request-origin";

export function imageResponse(
  value: unknown,
  requestUrl: string,
  fallback: string,
  headers?: HeaderLookup | null
) {
  const url = typeof value === "string" ? value : "";
  const match = url.match(/^data:(image\/(?:png|jpeg|webp|gif|avif|svg\+xml));base64,([A-Za-z0-9+/=\s]+)$/);
  const reqUrl = new URL(requestUrl);
  const hasVersion = reqUrl.searchParams.has("v");
  const cacheControl = hasVersion
    ? "public, max-age=31536000, immutable"
    : "public, max-age=86400, stale-while-revalidate=604800";
  if (match) return new NextResponse(Buffer.from(match[2], "base64"), { headers: { "Content-Type": match[1], "X-Content-Type-Options": "nosniff", "Cache-Control": cacheControl } });
  if (/^https?:\/\//.test(url)) return NextResponse.redirect(url, 307);
  const candidate = url.startsWith("/") && !url.startsWith("//") ? url : fallback;
  const targetUrl = new URL(candidate, resolveRequestOrigin(requestUrl, headers));
  const safeTarget =
    targetUrl.pathname === reqUrl.pathname
      ? new URL(fallback, resolveRequestOrigin(requestUrl, headers))
      : targetUrl;
  return NextResponse.redirect(safeTarget, 307);
}
