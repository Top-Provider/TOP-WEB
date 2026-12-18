import { NextRequest, NextResponse } from "next/server";
import { HttpError } from "@/lib/api-error";

/**
 * Serve a video stored in the database as a `data:video/...;base64,` string (or redirect to an http(s) URL),
 * with HTTP Range support so browsers can seek and stream it.
 */
export function videoResponse(value: unknown, req: NextRequest): NextResponse {
  if (typeof value !== "string" || !value) throw new HttpError(404, "ไม่พบวิดีโอ");

  const match = value.match(
    /^data:(video\/(?:mp4|webm|ogg|quicktime));base64,([A-Za-z0-9+/=\s]+)$/
  );
  if (match) {
    const mimeType = match[1];
    const buffer = Buffer.from(match[2], "base64");
    const total = buffer.length;
    const rangeHeader = req.headers.get("range");

    if (rangeHeader) {
      const rangeMatch = rangeHeader.match(/bytes=(\d+)-(\d*)/);
      if (rangeMatch) {
        const start = Number(rangeMatch[1]);
        const end = rangeMatch[2]
          ? Math.min(Number(rangeMatch[2]), total - 1)
          : total - 1;
        if (start >= total || start > end) {
          return new NextResponse(null, {
            status: 416,
            headers: { "Content-Range": `bytes */${total}` },
          });
        }
        const chunk = buffer.subarray(start, end + 1);
        return new NextResponse(chunk, {
          status: 206,
          headers: {
            "Content-Type": mimeType,
            "Content-Range": `bytes ${start}-${end}/${total}`,
            "Accept-Ranges": "bytes",
            "Content-Length": String(chunk.length),
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "public, max-age=300",
          },
        });
      }
    }

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": mimeType,
        "Accept-Ranges": "bytes",
        "Content-Length": String(total),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=300",
      },
    });
  }

  if (/^https?:\/\//.test(value)) {
    return NextResponse.redirect(value, 307);
  }
  throw new HttpError(404, "ไม่พบวิดีโอ");
}
