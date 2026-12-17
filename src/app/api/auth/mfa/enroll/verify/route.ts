import { NextRequest } from "next/server";
import { z } from "zod";
import { checkOrigin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { query } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { audit } from "@/lib/audit";
import { checkTotp, consumeOpenEnrollment, decryptSecret, deleteChallenge, loadAccount, replaceRecoveryCodes, saveAccountTotp, spendChallenge, startSession } from "@/lib/mfa";

const body = z.object({ mfaToken: z.string().max(128), code: z.string().trim().regex(/^\d{6}$/), newPassword: z.string().min(12).max(256).optional() }).strict();

/** Confirms the authenticator works (first code) before 2FA is switched on, then issues recovery codes + session. */
export async function POST(req: NextRequest) {
  try {
    checkOrigin(req);
    const input = body.parse(await req.json());
    const challenge = await spendChallenge(input.mfaToken, "enroll");
    if (!challenge.setup_verified || !challenge.challenge) throw new HttpError(401, "ต้องยืนยันรหัสตั้งค่าก่อน");
    if (challenge.must_change_password && !input.newPassword) throw new HttpError(400, "กรุณาตั้งรหัสผ่านใหม่ (อย่างน้อย 12 ตัวอักษร)");
    const account = await loadAccount(challenge.account_id);
    const secret = decryptSecret(challenge.challenge);
    const step = checkTotp(secret, input.code);
    if (step === null) throw new HttpError(401, "Authenticator code ไม่ถูกต้อง ตรวจสอบเวลาในมือถือแล้วลองใหม่");
    if (challenge.must_change_password && !(await consumeOpenEnrollment(account.id))) throw new HttpError(401, "หมดเวลาตั้งค่า 2FA กรุณาติดต่อผู้ดูแลระบบ");
    await saveAccountTotp(account.id, secret, step);
    if (challenge.must_change_password && input.newPassword) {
      await query("UPDATE admin_accounts SET password_hash = $1 WHERE id = $2", [await hashPassword(input.newPassword), account.id]);
    }
    const recoveryCodes = await replaceRecoveryCodes(account.id);
    await audit(req, { actor: account, action: "mfa.enrolled" });
    await audit(req, { actor: account, action: "login.success", detail: { method: "enroll" } });
    await deleteChallenge(challenge.token_hash);
    return startSession(account, { recoveryCodes });
  } catch (error) { return apiError(error); }
}
