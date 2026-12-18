import { NextRequest } from "next/server";
import { readJsonLimited } from "@/lib/request-body";
import { z } from "zod";
import { checkOrigin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { audit } from "@/lib/audit";
import { query } from "@/lib/db";
import { checkTotp, consumeOpenEnrollment, decryptSecret, deleteChallenge, loadAccount, replaceRecoveryCodes, saveAccountTotp, spendChallenge, startSession } from "@/lib/mfa";
import { hashPassword, verifyPassword } from "@/lib/password";

const body = z.object({
  mfaToken: z.string().max(128),
  code: z.string().trim().regex(/^\d{6}$/),
  // The password the user logged in with was issued by an admin and usually sent by chat or email,
  // so every enrollment replaces it with one only the user knows (same rule as changing it later).
  newPassword: z.string().min(12, "รหัสผ่านใหม่ต้องยาวอย่างน้อย 12 ตัวอักษร").max(256),
}).strict();

/**
 * Confirms the authenticator works (first code) and sets the user's own password before 2FA is
 * switched on, then signs out any other session and issues recovery codes + a new session.
 */
export async function POST(req: NextRequest) {
  try {
    checkOrigin(req);
    const input = body.parse(await readJsonLimited(req));
    const challenge = await spendChallenge(input.mfaToken, "enroll");
    if (!challenge.setup_verified || !challenge.challenge) throw new HttpError(401, "ต้องยืนยันรหัสตั้งค่าก่อน");
    const account = await loadAccount(challenge.account_id);
    const secret = decryptSecret(challenge.challenge);
    const step = checkTotp(secret, input.code);
    if (step === null) throw new HttpError(401, "Authenticator code ไม่ถูกต้อง ตรวจสอบเวลาในมือถือแล้วลองใหม่");
    const current = await query("SELECT id, password_hash FROM admin_accounts WHERE id = $1", [account.id]);
    const currentHash = current.rows[0]?.password_hash;
    if (currentHash && (await verifyPassword(input.newPassword, String(currentHash)))) {
      throw new HttpError(400, "รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านที่ได้รับจากผู้ดูแลระบบ");
    }
    // Checked last, so a typo above does not spend the one-time enrollment window.
    if (challenge.must_change_password && !(await consumeOpenEnrollment(account.id))) throw new HttpError(401, "หมดเวลาตั้งค่า 2FA กรุณาติดต่อผู้ดูแลระบบ");
    await query("UPDATE admin_accounts SET password_hash = $1 WHERE id = $2", [await hashPassword(input.newPassword), account.id]);
    await query("DELETE FROM admin_sessions WHERE account_id = $1", [account.id]);
    await saveAccountTotp(account.id, secret, step);
    const recoveryCodes = await replaceRecoveryCodes(account.id);
    await audit(req, { actor: account, action: "password.change", detail: { method: "enroll" } });
    await audit(req, { actor: account, action: "mfa.enrolled" });
    await audit(req, { actor: account, action: "login.success", detail: { method: "enroll" } });
    await deleteChallenge(challenge.token_hash);
    return startSession(account, { recoveryCodes });
  } catch (error) { return apiError(error); }
}
