import { NextRequest } from "next/server";
import { pgSelect } from "@/lib/db";
import { recordId } from "@/lib/data-validation";
import { requireAdmin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { videoResponse } from "@/lib/video-response";

/** Stream a software program's video stored as base64 in TB_PRODUCT_SOFTWARE.video_url (see lib/software-media.ts). */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = recordId.parse((await params).id);
    const isAdmin = await requireAdmin(req).then(
      () => true,
      () => false
    );
    const [row] = await pgSelect({
      table: "TB_PRODUCT_SOFTWARE",
      select: "video_url",
      id,
      where: isAdmin ? undefined : { is_active: true },
    });
    if (!row) throw new HttpError(404, "ไม่พบวิดีโอ");
    return videoResponse(row.video_url, req);
  } catch (error) {
    return apiError(error);
  }
}
