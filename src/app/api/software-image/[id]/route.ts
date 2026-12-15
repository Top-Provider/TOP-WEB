import { NextRequest } from "next/server";
import { pgSelect } from "@/lib/db";
import { recordId } from "@/lib/data-validation";
import { imageResponse } from "@/lib/image-response";
import { apiError, HttpError } from "@/lib/api-error";
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const requested = req.nextUrl.searchParams.get("field") || "cover_image_url";
    const allowed = "TB_PRODUCT_SOFTWARE" === "TB_PRODUCT_SOFTWARE" ? ["cover_image_url", "feature_1_image", "feature_2_image", "architecture_image"] : ["cover_image_url"];
    const field = allowed.includes(requested) ? requested : "cover_image_url";
    const [row] = await pgSelect({ table: "TB_PRODUCT_SOFTWARE", select: field, id: recordId.parse((await params).id) });
    if (!row) throw new HttpError(404, "ไม่พบภาพ");
    if (!row[field]) throw new HttpError(404, "ไม่พบภาพ");
    const response = imageResponse(row[field], req.url, "/assets/vitanix-claim.png", req.headers);
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (error) { return apiError(error); }
}
