import { NextRequest } from "next/server";
import { pgSelect } from "@/lib/db";
import { recordId } from "@/lib/data-validation";
import { imageResponse } from "@/lib/image-response";
import { requireAdmin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";

const IMAGE_FIELDS = ["cover_image_url", "feature_1_image", "feature_2_image", "architecture_image"];

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const requested = req.nextUrl.searchParams.get("field") || "cover_image_url";
    const field = IMAGE_FIELDS.includes(requested) ? requested : "cover_image_url";
    // Unpublished programs stay private to the back office, like every other public image route.
    const isAdmin = await requireAdmin(req).then(() => true, () => false);
    const [row] = await pgSelect({
      table: "TB_PRODUCT_SOFTWARE",
      select: field,
      id: recordId.parse((await params).id),
      where: isAdmin ? undefined : { is_active: true },
    });
    if (!row) throw new HttpError(404, "ไม่พบภาพ");
    if (!row[field]) throw new HttpError(404, "ไม่พบภาพ");
    const response = imageResponse(row[field], req.url, "/assets/vitanix-claim.png", req.headers);
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (error) { return apiError(error); }
}
