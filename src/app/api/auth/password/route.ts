import { NextRequest } from "next/server";
import { readJsonLimited } from "@/lib/request-body";
import { z } from "zod";
import { query } from "@/lib/db";
import { requireHrOrAdmin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { jsonNoStore, reauthenticate, revokeOtherSessions } from "@/lib/mfa";
import { audit } from "@/lib/audit";
import { hashPassword } from "@/lib/password";

const body = z.object({ password: z.string().max(256), newPassword: z.string().min(12).max(256) }).strict();

/** Change own password. Needs the current password; other sessions are signed out. */
export async function POST(req: NextRequest) {
  try {
    const user = await requireHrOrAdmin(req);
    const input = body.parse(await readJsonLimited(req));
    if (input.newPassword === input.password) throw new HttpError(400, "รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม");
    await reauthenticate(user, input.password, undefined, false);
    await query("UPDATE admin_accounts SET password_hash = $1 WHERE id = $2", [await hashPassword(input.newPassword), user.id]);
    await audit(req, { actor: user, action: "password.change" });
    await revokeOtherSessions(req, user.id);
    return jsonNoStore({ success: true });
  } catch (error) { return apiError(error); }
}
