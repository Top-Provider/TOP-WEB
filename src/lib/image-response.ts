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
  if (match) {
    const responseHeaders: Record<string, string> = {
      "Content-Type": match[1],
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": cacheControl,
      // Uploaded images are untrusted. An SVG can carry <script>; opened directly from our origin it would run with the
      // visitor's admin cookie. A sandboxed, script-free CSP stops that while <img src> keeps rendering normally.
      "Content-Security-Policy": "default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox",
    };
    // Opening an SVG URL directly downloads it instead of rendering it on our origin (img tags ignore this header).
    if (match[1] === "image/svg+xml") responseHeaders["Content-Disposition"] = 'attachment; filename="image.svg"';
    return new NextResponse(Buffer.from(match[2], "base64"), { headers: responseHeaders });
  }
  if (/^https?:\/\//.test(url)) return NextResponse.redirect(url, 307);
  const candidate = url.startsWith("/") && !url.startsWith("//") ? url : fallback;
  const targetUrl = new URL(candidate, resolveRequestOrigin(requestUrl, headers));
  const safeTarget =
    targetUrl.pathname === reqUrl.pathname
      ? new URL(fallback, resolveRequestOrigin(requestUrl, headers))
      : targetUrl;
  return NextResponse.redirect(safeTarget, 307);
}
