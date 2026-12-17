import { NextRequest } from "next/server";
import { query } from "@/lib/db";
import { requireHrOrAdmin } from "@/lib/admin-auth";
import { apiError } from "@/lib/api-error";
import { jsonNoStore } from "@/lib/mfa";

export async function GET(req: NextRequest) {
  try {
    const user = await requireHrOrAdmin(req);
    const totp = await query("SELECT created_at FROM admin_totp WHERE account_id = $1", [user.id]);
    const left = await query("SELECT count(*)::int AS n FROM admin_recovery_codes WHERE account_id = $1 AND used_at IS NULL", [user.id]);
    return jsonNoStore({ success: true, enrolledAt: totp.rows[0]?.created_at ?? null, recoveryCodesLeft: Number(left.rows[0]?.n ?? 0) });
  } catch (error) { return apiError(error); }
}
