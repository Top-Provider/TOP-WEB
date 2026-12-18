import { HttpError } from "@/lib/api-error";

/** Small JSON bodies (login, 2FA): nothing legitimate comes close to this. */
export const JSON_BODY_LIMIT = 16 * 1024;

const TOO_LARGE = "ข้อมูลที่ส่งมีขนาดใหญ่เกินไป";

/**
 * Read a request body but stop as soon as it passes `maxBytes`.
 * Route handlers have no body size limit of their own and req.json()/req.formData() buffer everything first,
 * so a public route could otherwise be made to hold a ~100 MB upload in memory per request.
 */
export async function readBodyLimited(req: Request, maxBytes: number): Promise<Uint8Array<ArrayBuffer>> {
  const declared = Number(req.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) throw new HttpError(413, TOO_LARGE);
  if (!req.body) return new Uint8Array(0);

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => undefined);
      throw new HttpError(413, TOO_LARGE);
    }
    chunks.push(value);
  }
  const body = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body;
}

/** Like req.json(), capped at `maxBytes`. Invalid JSON throws SyntaxError, which apiError maps to 400 as before. */
export async function readJsonLimited(req: Request, maxBytes = JSON_BODY_LIMIT): Promise<unknown> {
  const body = await readBodyLimited(req, maxBytes);
  return JSON.parse(new TextDecoder().decode(body));
}

/** Like req.formData(), capped at `maxBytes`. */
export async function readFormDataLimited(req: Request, maxBytes: number): Promise<FormData> {
  const body = await readBodyLimited(req, maxBytes);
  return new Response(body, { headers: { "content-type": req.headers.get("content-type") ?? "" } }).formData();
}
