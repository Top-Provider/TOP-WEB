import { NextRequest } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { checkOrigin, isBackofficeRole } from "@/lib/admin-auth";
import { createChallenge, hasOpenEnrollment, hasTotp, jsonNoStore } from "@/lib/mfa";
import { apiError, HttpError } from "@/lib/api-error";
import { audit } from "@/lib/audit";
import { hashToken, verifyPassword } from "@/lib/password";

async function recordAttempt(key: string): Promise<number> {
  const result = await query(`INSERT INTO admin_login_attempts (account_key) VALUES ($1)
    ON CONFLICT (account_key) DO UPDATE SET
    attempts = CASE WHEN admin_login_attempts.window_start < now() - interval '15 minutes' THEN 1 ELSE admin_login_attempts.attempts + 1 END,
    window_start = CASE WHEN admin_login_attempts.window_start < now() - interval '15 minutes' THEN now() ELSE admin_login_attempts.window_start END
    RETURNING attempts`, [key]);
  return Number(result.rows[0].attempts);
}

export async function POST(req: NextRequest) {
  try {
    checkOrigin(req);
    const { username, password } = z.object({ username: z.string().trim().min(1).max(254).transform(v => v.toLowerCase()), password: z.string().min(1).max(256) }).strict().parse(await req.json());
    // Atomic, shared across processes; do not trust client-supplied forwarding headers.
    const key = hashToken(username);
    const attempts = await recordAttempt(key);
    if (attempts > 10) throw new HttpError(429, "เข้าสู่ระบบไม่สำเร็จหลายครั้ง กรุณาลองใหม่ใน 15 นาที");
    // Optional per-IP throttle. Only enabled when a trusted reverse proxy header is configured
    // (e.g. TRUSTED_IP_HEADER=cf-connecting-ip); otherwise client-supplied headers are ignored.
    const ipHeader = process.env.TRUSTED_IP_HEADER?.trim().toLowerCase();
    const clientIp = ipHeader ? req.headers.get(ipHeader)?.split(",")[0]?.trim() : "";
    const ipKey = clientIp ? hashToken(`ip:${clientIp}`) : null;
    if (ipKey && (await recordAttempt(ipKey)) > 30) throw new HttpError(429, "เข้าสู่ระบบไม่สำเร็จหลายครั้ง กรุณาลองใหม่ใน 15 นาที");
    const result = await query("SELECT id, password_hash, role, is_active FROM admin_accounts WHERE username = $1", [username]);
    const account = result.rows[0];
    const dummyHash = `scrypt:${"0".repeat(32)}:${"0".repeat(128)}`;
    const valid = await verifyPassword(password, account?.password_hash || dummyHash);
    if (!valid || !account?.is_active || !isBackofficeRole(String(account.role))) {
      await audit(req, { action: "login.failed", target: username });
      throw new HttpError(401, "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
    }
    // Password is only the first factor: no session cookie is issued until the authenticator code (or a recovery code) passes.
    const accountId = Number(account.id);
    const enrolled = await hasTotp(accountId);
    const mfaToken = await createChallenge(accountId, enrolled ? "login" : "enroll");
    return jsonNoStore({ success: true, step: enrolled ? "mfa" : "enroll", mfaToken, ...(enrolled ? {} : { openEnrollment: await hasOpenEnrollment(accountId) }) });
  } catch (error) { return apiError(error); }
}
