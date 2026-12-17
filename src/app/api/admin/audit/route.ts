import { NextRequest } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { apiError } from "@/lib/api-error";
import { jsonNoStore } from "@/lib/mfa";

/** Latest security events (admin only). */
export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const limit = Math.min(Math.max(Number(req.nextUrl.searchParams.get("limit")) || 200, 1), 500);
    const result = await query(`SELECT id, at, actor_username, action, target, detail, ip FROM admin_audit_log ORDER BY id DESC LIMIT $1`, [limit]);
    return jsonNoStore({ success: true, events: result.rows });
  } catch (error) { return apiError(error); }
}
