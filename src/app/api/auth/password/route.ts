import { NextRequest } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { requireHrOrAdmin, SESSION_COOKIE } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { jsonNoStore, reauthenticate } from "@/lib/mfa";
import { audit } from "@/lib/audit";
import { hashPassword, hashToken } from "@/lib/password";

const body = z.object({ password: z.string().max(256), newPassword: z.string().min(12).max(256) }).strict();

/** Change own password. Needs the current password; other sessions are signed out. */
export async function POST(req: NextRequest) {
  try {
    const user = await requireHrOrAdmin(req);
    const input = body.parse(await req.json());
    if (input.newPassword === input.password) throw new HttpError(400, "รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม");
    await reauthenticate(user, input.password, undefined, false);
    await query("UPDATE admin_accounts SET password_hash = $1 WHERE id = $2", [await hashPassword(input.newPassword), user.id]);
    await audit(req, { actor: user, action: "password.change" });
    const current = req.cookies.get(SESSION_COOKIE)?.value ?? "";
    await query("DELETE FROM admin_sessions WHERE account_id = $1 AND token_hash <> $2", [user.id, hashToken(current)]);
    return jsonNoStore({ success: true });
  } catch (error) { return apiError(error); }
}
