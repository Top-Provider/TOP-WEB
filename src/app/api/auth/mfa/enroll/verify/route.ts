import { NextRequest } from "next/server";
import { readJsonLimited } from "@/lib/request-body";
import { z } from "zod";
import { checkOrigin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { audit } from "@/lib/audit";
import { checkTotp, consumeOpenEnrollment, decryptSecret, deleteChallenge, loadAccount, replaceRecoveryCodes, saveAccountTotp, spendChallenge, startSession } from "@/lib/mfa";

const body = z.object({ mfaToken: z.string().max(128), code: z.string().trim().regex(/^\d{6}$/) }).strict();

/** Confirms the authenticator works (first code) before 2FA is switched on, then issues recovery codes + session. */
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
    if (challenge.must_change_password && !(await consumeOpenEnrollment(account.id))) throw new HttpError(401, "หมดเวลาตั้งค่า 2FA กรุณาติดต่อผู้ดูแลระบบ");
    await saveAccountTotp(account.id, secret, step);
    const recoveryCodes = await replaceRecoveryCodes(account.id);
    await audit(req, { actor: account, action: "mfa.enrolled" });
    await audit(req, { actor: account, action: "login.success", detail: { method: "enroll" } });
    await deleteChallenge(challenge.token_hash);
    return startSession(account, { recoveryCodes });
  } catch (error) { return apiError(error); }
}
