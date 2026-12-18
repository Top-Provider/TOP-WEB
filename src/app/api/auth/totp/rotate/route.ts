import { NextRequest } from "next/server";
import { readJsonLimited } from "@/lib/request-body";
import { z } from "zod";
import { requireHrOrAdmin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { audit } from "@/lib/audit";
import {
  checkTotp, createChallenge, decryptSecret, deleteChallenge, encryptSecret, jsonNoStore, newTotpSecret, reauthenticate, revokeOtherSessions, saveAccountTotp, spendChallenge, totpEnrollmentInfo,
} from "@/lib/mfa";

const body = z.discriminatedUnion("step", [
  z.object({ step: z.literal("options"), password: z.string(), code: z.string() }).strict(),
  z.object({ step: z.literal("verify"), mfaToken: z.string().max(128), code: z.string().trim().regex(/^\d{6}$/) }).strict(),
]);

/** Move to a new phone/authenticator. Needs password + a current code; the new device must prove itself before the swap. */
export async function POST(req: NextRequest) {
  try {
    const user = await requireHrOrAdmin(req);
    const input = body.parse(await readJsonLimited(req));
    if (input.step === "options") {
      await reauthenticate(user, input.password, input.code);
      const secret = newTotpSecret();
      const mfaToken = await createChallenge(user.id, "rotate", encryptSecret(secret));
      return jsonNoStore({ success: true, mfaToken, ...(await totpEnrollmentInfo(user.username, secret)) });
    }
    const challenge = await spendChallenge(input.mfaToken, "rotate");
    if (challenge.account_id !== user.id || !challenge.challenge) throw new HttpError(401, "คำขอไม่ถูกต้อง");
    const secret = decryptSecret(challenge.challenge);
    const step = checkTotp(secret, input.code);
    if (step === null) throw new HttpError(401, "Authenticator code ไม่ถูกต้อง");
    await saveAccountTotp(user.id, secret, step);
    await deleteChallenge(challenge.token_hash);
    // A lost or stolen phone is the usual reason to rotate: sessions opened with the old authenticator must end too.
    await revokeOtherSessions(req, user.id);
    await audit(req, { actor: user, action: "totp.rotate" });
    return jsonNoStore({ success: true });
  } catch (error) { return apiError(error); }
}
