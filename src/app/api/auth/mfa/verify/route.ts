import { NextRequest } from "next/server";
import { readJsonLimited } from "@/lib/request-body";
import { z } from "zod";
import { query } from "@/lib/db";
import { checkOrigin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { audit } from "@/lib/audit";
import {
  clearSecondFactorThrottle, consumeRecoveryCode, deleteChallenge, loadAccount, spendChallenge, startSession, throttleSecondFactor, verifyAccountTotp,
} from "@/lib/mfa";

const body = z.union([
  z.object({ mfaToken: z.string().max(128), code: z.string().trim().regex(/^\d{6}$/) }).strict(),
  z.object({ mfaToken: z.string().max(128), recoveryCode: z.string().min(8).max(32) }).strict(),
]);

/** Second step of login: a 6-digit authenticator code, or a one-time recovery code. */
export async function POST(req: NextRequest) {
  try {
    checkOrigin(req);
    const input = body.parse(await readJsonLimited(req));
    const challenge = await spendChallenge(input.mfaToken, "login");
    const account = await loadAccount(challenge.account_id);
    try { await throttleSecondFactor(account.username); }
    catch (error) { await audit(req, { actor: account, action: "mfa.locked" }); throw error; }
    const method = "recoveryCode" in input ? "recovery" : "totp";
    const passed = "recoveryCode" in input ? await consumeRecoveryCode(account.id, input.recoveryCode) : await verifyAccountTotp(account.id, input.code);
    if (!passed) {
      await audit(req, { actor: account, action: "mfa.failed", detail: { method } });
      throw new HttpError(401, method === "recovery" ? "รหัสกู้คืนไม่ถูกต้องหรือถูกใช้ไปแล้ว" : "Authenticator code ไม่ถูกต้องหรือถูกใช้ไปแล้ว");
    }
    await audit(req, { actor: account, action: "login.success", detail: { method } });
    await deleteChallenge(challenge.token_hash);
    await clearSecondFactorThrottle(account.username);
    const extra: Record<string, unknown> = {};
    if ("recoveryCode" in input) {
      const left = await query("SELECT count(*)::int AS n FROM admin_recovery_codes WHERE account_id = $1 AND used_at IS NULL", [account.id]);
      extra.recoveryCodesLeft = Number(left.rows[0]?.n ?? 0);
    }
    return startSession(account, extra);
  } catch (error) { return apiError(error); }
}
