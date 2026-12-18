import { NextRequest } from "next/server";
import { query } from "@/lib/db";
import { recordId } from "@/lib/data-validation";
import { imageResponse } from "@/lib/image-response";
import { requireAdmin } from "@/lib/admin-auth";
import { EXECUTIVE_ROLES } from "@/lib/team";
import { apiError, HttpError } from "@/lib/api-error";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = recordId.parse((await params).id);
    // Only photos of people the website actually shows (same rule as /api/team: show_on_home or an executive role),
    // so staff never chosen for the site cannot be enumerated by id. Admins can see every active user.
    const isAdmin = await requireAdmin(req).then(() => true, () => false);
    const result = await query(
      `SELECT avatar_url FROM public."TB_USERS"
        WHERE id = $1 AND is_active = true
          AND ($2::boolean OR show_on_home = true OR upper(coalesce(job_role, '')) = ANY($3::text[]))`,
      [id, isAdmin, EXECUTIVE_ROLES]
    );
    const row = result.rows[0];
    if (!row) throw new HttpError(404, "ไม่พบภาพ");
    return imageResponse(row.avatar_url, req.url, "/images/team_collab.jpg", req.headers);
  } catch (error) {
    return apiError(error);
  }
}
