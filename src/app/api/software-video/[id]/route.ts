import { NextRequest } from "next/server";
import { pgSelect } from "@/lib/db";
import { recordId } from "@/lib/data-validation";
import { requireAdmin } from "@/lib/admin-auth";
import { apiError } from "@/lib/api-error";
import { cachedVideo, parseVideo, serveVideo } from "@/lib/video-response";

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
    const load = async () => {
      const [row] = await pgSelect({
        table: "TB_PRODUCT_SOFTWARE",
        select: "video_url",
        id,
        where: isAdmin ? undefined : { is_active: true },
      });
      return row ? parseVideo(row.video_url) : null;
    };
    // Admins read fresh (they may have just replaced the video); the public share a short-lived decoded copy.
    return serveVideo(isAdmin ? await load() : await cachedVideo(`software:${id}`, load), req);
  } catch (error) {
    return apiError(error);
  }
}
