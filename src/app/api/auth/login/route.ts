import { NextRequest } from "next/server";
import { readJsonLimited } from "@/lib/request-body";
import { z } from "zod";
import { query } from "@/lib/db";
import { checkOrigin, codeOnlyLoginEnabled, isBackofficeRole } from "@/lib/admin-auth";
import {
  clearSecondFactorThrottle, consumeRecoveryCode, createChallenge, hasOpenEnrollment, hasTotp, jsonNoStore, loadAccount, startSession, throttleSecondFactor, verifyAccountTotp,
} from "@/lib/mfa";
import { apiError, HttpError } from "@/lib/api-error";
import { audit } from "@/lib/audit";
import { hashToken, verifyPassword } from "@/lib/password";

/** One message for every credential failure (wrong user, password or code) so responses reveal nothing. */
const LOGIN_FAILED = "ชื่อผู้ใช้ รหัสผ่าน หรือ Authenticator code ไม่ถูกต้อง";

async function recordAttempt(key: string): Promise<number> {
  const result = await query(`INSERT INTO admin_login_attempts (account_key) VALUES ($1)
    ON CONFLICT (account_key) DO UPDATE SET
    attempts = CASE WHEN admin_login_attempts.window_start < now() - interval '15 minutes' THEN 1 ELSE admin_login_attempts.attempts + 1 END,
    window_start = CASE WHEN admin_login_attempts.window_start < now() - interval '15 minutes' THEN now() ELSE admin_login_attempts.window_start END
    RETURNING attempts`, [key]);
  return Number(result.rows[0].attempts);
}

/** Sign in with the 6-digit authenticator code alone. Only for active, enrolled accounts; recovery codes are not accepted. */
async function codeOnlyLogin(req: NextRequest, account: Record<string, unknown> | undefined, username: string, code: string | undefined, recoveryCode: string | undefined) {
  if (!code || recoveryCode || !account?.is_active || !isBackofficeRole(String(account.role)) || !(await hasTotp(Number(account.id)))) {
    await audit(req, { action: "login.failed", target: username, detail: { method: "totp-only" } });
    throw new HttpError(401, LOGIN_FAILED);
  }
  const full = await loadAccount(Number(account.id));
  try { await throttleSecondFactor(full.username); }
  catch (error) { await audit(req, { actor: full, action: "mfa.locked" }); throw error; }
  if (!(await verifyAccountTotp(full.id, code))) { await audit(req, { actor: full, action: "mfa.failed", detail: { method: "totp-only" } }); throw new HttpError(401, LOGIN_FAILED); }
  await audit(req, { actor: full, action: "login.success", detail: { method: "totp-only" } });
  await clearSecondFactorThrottle(full.username);
  return startSession(full, {});
}

export async function POST(req: NextRequest) {
  try {
    checkOrigin(req);
    const { username, password, code, recoveryCode } = z.object({
      username: z.string().trim().min(1).max(254).transform(v => v.toLowerCase()), password: z.string().min(1).max(256).optional(),
      // Second factor, sent together with the password so a wrong password and a wrong code look identical.
      // With no password, a valid authenticator code alone signs in only when ADMIN_CODE_ONLY_LOGIN=true.
      code: z.string().trim().regex(/^\d{6}$/).optional(), recoveryCode: z.string().min(8).max(32).optional(),
    }).strict().parse(await readJsonLimited(req));
    if (password === undefined && !codeOnlyLoginEnabled()) {
      // Refused before any account lookup, code check or audit write: the answer is the same for every
      // username, and nothing is verified, so there is nothing to record.
      throw new HttpError(400, "กรุณากรอกรหัสผ่าน");
    }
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
    if (password === undefined) return await codeOnlyLogin(req, account, username, code, recoveryCode);
    const dummyHash = `scrypt:${"0".repeat(32)}:${"0".repeat(128)}`;
    const valid = await verifyPassword(password, account?.password_hash || dummyHash);
    if (!valid || !account?.is_active || !isBackofficeRole(String(account.role))) {
      await audit(req, { action: "login.failed", target: username });
      throw new HttpError(401, LOGIN_FAILED);
    }
    // Password is only the first factor: no session cookie is issued until the authenticator code (or a recovery code) passes.
    const accountId = Number(account.id);
    if (!(await hasTotp(accountId))) {
      const mfaToken = await createChallenge(accountId, "enroll");
      return jsonNoStore({ success: true, step: "enroll", mfaToken, openEnrollment: await hasOpenEnrollment(accountId) });
    }
    const method = recoveryCode ? "recovery" : "totp";
    const full = await loadAccount(accountId);
    if (!code && !recoveryCode) {
      // Password is right but the account has 2FA: no session yet, the client asks for the authenticator code (or a recovery code) next.
      return jsonNoStore({ success: true, step: "mfa", mfaToken: await createChallenge(accountId, "login") });
    }
    try { await throttleSecondFactor(full.username); }
    catch (error) { await audit(req, { actor: full, action: "mfa.locked" }); throw error; }
    const passed = recoveryCode ? await consumeRecoveryCode(accountId, recoveryCode) : await verifyAccountTotp(accountId, code!);
    if (!passed) { await audit(req, { actor: full, action: "mfa.failed", detail: { method } }); throw new HttpError(401, LOGIN_FAILED); }
    await audit(req, { actor: full, action: "login.success", detail: { method } });
    await clearSecondFactorThrottle(full.username);
    const extra: Record<string, unknown> = {};
    if (recoveryCode) {
      const left = await query("SELECT count(*)::int AS n FROM admin_recovery_codes WHERE account_id = $1 AND used_at IS NULL", [accountId]);
      extra.recoveryCodesLeft = Number(left.rows[0]?.n ?? 0);
    }
    return startSession(full, extra);
  } catch (error) { return apiError(error); }
}
