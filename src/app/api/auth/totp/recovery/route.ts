import { NextRequest } from "next/server";
import { readJsonLimited } from "@/lib/request-body";
import { z } from "zod";
import { requireHrOrAdmin } from "@/lib/admin-auth";
import { apiError } from "@/lib/api-error";
import { audit } from "@/lib/audit";
import { jsonNoStore, reauthenticate, replaceRecoveryCodes, revokeOtherSessions } from "@/lib/mfa";

/** Issues a fresh set of recovery codes and invalidates the old ones. */
export async function POST(req: NextRequest) {
  try {
    const user = await requireHrOrAdmin(req);
    const { password, code } = z.object({ password: z.string(), code: z.string() }).strict().parse(await readJsonLimited(req));
    await reauthenticate(user, password, code);
    const recoveryCodes = await replaceRecoveryCodes(user.id);
    // New codes usually mean the old ones leaked; anyone who signed in with them is signed out.
    await revokeOtherSessions(req, user.id);
    await audit(req, { actor: user, action: "recovery.regenerate" });
    return jsonNoStore({ success: true, recoveryCodes });
  } catch (error) { return apiError(error); }
}
