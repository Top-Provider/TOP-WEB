import { NextRequest } from "next/server";
import { pgSelect } from "@/lib/db";
import { recordId } from "@/lib/data-validation";
import { requireAdmin } from "@/lib/admin-auth";
import { ensureActivityVideoColumn } from "@/lib/activity-repository";
import { apiError, HttpError } from "@/lib/api-error";
import { videoResponse } from "@/lib/video-response";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await ensureActivityVideoColumn();
    const id = recordId.parse((await params).id);
    const isAdmin = await requireAdmin(req).then(
      () => true,
      () => false
    );
    const [row] = await pgSelect({
      table: "TB_ACTIVITIES",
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
