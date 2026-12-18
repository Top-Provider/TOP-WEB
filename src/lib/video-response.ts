import { NextRequest, NextResponse } from "next/server";
import { HttpError } from "@/lib/api-error";

export type StoredVideo =
  | { kind: "data"; mimeType: string; buffer: Buffer<ArrayBuffer> }
  | { kind: "redirect"; url: string };

/** Decode a stored `data:video/...;base64,` string, or accept an http(s) URL to redirect to. Anything else is null. */
export function parseVideo(value: unknown): StoredVideo | null {
  if (typeof value !== "string" || !value) return null;
  const match = value.match(/^data:(video\/(?:mp4|webm|ogg|quicktime));base64,([A-Za-z0-9+/=\s]+)$/);
  if (match) return { kind: "data", mimeType: match[1], buffer: Buffer.from(match[2], "base64") };
  if (/^https?:\/\//.test(value)) return { kind: "redirect", url: value };
  return null;
}

/**
 * Public video cache. Without it every request, even a 1-byte Range probe, re-read the whole base64 value
 * (up to ~60 MB) from Postgres and decoded it again: a handful of parallel requests could tie up the DB pool.
 * Entries live CACHE_TTL_MS; concurrent misses share one load. Admins bypass it to see edits immediately.
 */
const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_MAX_BYTES = 64 * 1024 * 1024;
const ENTRY_MAX_BYTES = 32 * 1024 * 1024;

type CacheEntry = { video: StoredVideo | null; bytes: number; expires: number };
const cache = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<StoredVideo | null>>();

const sizeOf = (video: StoredVideo | null) => (video?.kind === "data" ? video.buffer.length : 0);

function store(key: string, video: StoredVideo | null, now: number) {
  const bytes = sizeOf(video);
  if (bytes > ENTRY_MAX_BYTES) return;
  cache.delete(key);
  let total = bytes;
  for (const [k, entry] of cache) {
    if (entry.expires <= now) cache.delete(k);
    else total += entry.bytes;
  }
  // Map keeps insertion order, so the first keys are the oldest: evict those until the new entry fits.
  for (const [k, entry] of cache) {
    if (total <= CACHE_MAX_BYTES) break;
    cache.delete(k);
    total -= entry.bytes;
  }
  cache.set(key, { video, bytes, expires: now + CACHE_TTL_MS });
}

export async function cachedVideo(key: string, load: () => Promise<StoredVideo | null>): Promise<StoredVideo | null> {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.video;

  const pending = inflight.get(key);
  if (pending) return pending;

  const promise = load()
    .then((video) => {
      store(key, video, Date.now());
      return video;
    })
    .finally(() => inflight.delete(key));
  inflight.set(key, promise);
  return promise;
}

/** Test hook. */
export function clearVideoCache() {
  cache.clear();
  inflight.clear();
}

/** Serve a stored video with HTTP Range support so browsers can seek and stream it. */
export function serveVideo(video: StoredVideo | null, req: NextRequest): NextResponse {
  if (!video) throw new HttpError(404, "ไม่พบวิดีโอ");
  if (video.kind === "redirect") return NextResponse.redirect(video.url, 307);

  const { mimeType, buffer } = video;
  const total = buffer.length;
  const rangeHeader = req.headers.get("range");

  if (rangeHeader) {
    const rangeMatch = rangeHeader.match(/bytes=(\d+)-(\d*)/);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = rangeMatch[2] ? Math.min(Number(rangeMatch[2]), total - 1) : total - 1;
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
