import { NextRequest } from "next/server";
import { z } from "zod";
import { requireHrOrAdmin } from "@/lib/admin-auth";
import { apiError } from "@/lib/api-error";
import { audit } from "@/lib/audit";
import { jsonNoStore, reauthenticate, replaceRecoveryCodes } from "@/lib/mfa";

/** Issues a fresh set of recovery codes and invalidates the old ones. */
export async function POST(req: NextRequest) {
  try {
    const user = await requireHrOrAdmin(req);
    const { password, code } = z.object({ password: z.string(), code: z.string() }).strict().parse(await req.json());
    await reauthenticate(user, password, code);
    const recoveryCodes = await replaceRecoveryCodes(user.id);
    await audit(req, { actor: user, action: "recovery.regenerate" });
    return jsonNoStore({ success: true, recoveryCodes });
  } catch (error) { return apiError(error); }
}
