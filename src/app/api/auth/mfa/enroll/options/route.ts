import { NextRequest } from "next/server";
import { readJsonLimited } from "@/lib/request-body";
import { z } from "zod";
import { checkOrigin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { hashToken } from "@/lib/password";
import {
  consumeSetupCode, hasOpenEnrollment, encryptSecret, hasTotp, jsonNoStore, loadAccount, newTotpSecret, setChallengeState, spendChallenge, totpEnrollmentInfo,
} from "@/lib/mfa";

const body = z.object({ mfaToken: z.string().max(128), setupCode: z.string().min(8).max(40).optional() }).strict();

/** First-authenticator enrollment. Requires the operator-issued one-time setup code, not just the password. */
export async function POST(req: NextRequest) {
  try {
    checkOrigin(req);
    const input = body.parse(await readJsonLimited(req));
    const challenge = await spendChallenge(input.mfaToken, "enroll");
    const account = await loadAccount(challenge.account_id);
    if (await hasTotp(account.id)) throw new HttpError(409, "บัญชีนี้ตั้งค่า 2FA แล้ว กรุณาเข้าสู่ระบบใหม่");
    // Either the typed one-time setup code, or an open enrollment window (only checked here, spent on success) opened when the admin created the user.
    // The challenge remembers which path was used (column must_change_password, kept for compatibility) so the window is spent on success.
    const viaOpenWindow = !input.setupCode;
    const allowed = viaOpenWindow ? await hasOpenEnrollment(account.id) : await consumeSetupCode(account.id, input.setupCode!);
    if (!allowed) throw new HttpError(401, viaOpenWindow ? "บัญชีนี้ยังไม่เปิดให้ตั้งค่า 2FA หรือหมดเวลาแล้ว กรุณาติดต่อผู้ดูแลระบบ" : "รหัสตั้งค่าไม่ถูกต้องหรือหมดอายุ กรุณาขอรหัสใหม่จากผู้ดูแลระบบ");
    const secret = newTotpSecret();
    await setChallengeState(hashToken(input.mfaToken), encryptSecret(secret), true, viaOpenWindow);
    return jsonNoStore({ success: true, ...(await totpEnrollmentInfo(account.username, secret)) });
  } catch (error) { return apiError(error); }
}
