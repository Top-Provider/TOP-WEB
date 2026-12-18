import { HttpError } from "@/lib/api-error";

/**
 * Cloudflare Turnstile ("are you human" check) for the public job application form.
 * Off until both keys are set in deploy.env, so the code can ship before the widget exists:
 *   TURNSTILE_SITE_KEY   – public, rendered into the form
 *   TURNSTILE_SECRET_KEY – private, used only here to verify tokens with Cloudflare
 */
const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
export const TURNSTILE_FIELD = "cf-turnstile-response";

export function turnstileSiteKey(): string | null {
  const site = process.env.TURNSTILE_SITE_KEY?.trim();
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  return site && secret ? site : null;
}

/** Throws HttpError unless Turnstile is disabled or the token is valid. Tokens are single-use and expire in 5 minutes. */
export async function requireTurnstile(token: unknown, remoteIp?: string | null): Promise<void> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!turnstileSiteKey() || !secret) return;

  if (typeof token !== "string" || !token || token.length > 2048) {
    throw new HttpError(400, "กรุณายืนยันว่าคุณไม่ใช่โปรแกรมอัตโนมัติก่อนส่งใบสมัคร");
  }

  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp) body.set("remoteip", remoteIp);

  let result: { success?: boolean; "error-codes"?: string[] };
  try {
    const res = await fetch(VERIFY_URL, { method: "POST", body, signal: AbortSignal.timeout(8000) });
    result = await res.json();
  } catch (error) {
    console.error("[turnstile] verify request failed", error);
    throw new HttpError(503, "ระบบยืนยันตัวตนขัดข้องชั่วคราว กรุณาลองใหม่อีกครั้ง");
  }

  if (result.success !== true) {
    console.warn("[turnstile] rejected", result["error-codes"]);
    throw new HttpError(400, "การยืนยันตัวตนไม่ผ่านหรือหมดอายุ กรุณายืนยันใหม่แล้วส่งอีกครั้ง");
  }
}
