import { NextRequest, NextResponse } from "next/server";
import { pgSelect } from "@/lib/db";
import { apiError, HttpError } from "@/lib/api-error";
import { requireAdmin } from "@/lib/admin-auth";
import { linkSoftwareMedia } from "@/lib/software-media";

/** Return the complete record for one selected software program. */
export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const requestedId = params.get("id");
    const id = requestedId && /^\d+$/.test(requestedId) ? requestedId : undefined;
    const slug = params.get("slug") || (requestedId && !id ? requestedId : undefined);

    if (!id && !slug) {
      throw new HttpError(400, "กรุณาระบุ id หรือ slug ของโปรแกรม");
    }

    const records = await pgSelect({
      table: "TB_PRODUCT_SOFTWARE",
      select: "*",
      where: {
        is_active: true,
        ...(id ? { id } : {}),
        ...(slug ? { slug } : {}),
      },
      limit: 1,
    });

    if (!records[0]) throw new HttpError(404, "ไม่พบโปรแกรมที่ต้องการ");

    // The admin edit form needs the stored base64 values to save them back unchanged; everyone else gets links
    // (the raw record was 3.2 MB for one program and cost a full DB read + transfer on every request).
    const isAdmin = await requireAdmin(request).then(() => true, () => false);
    return NextResponse.json(
      { success: true, table: "TB_PRODUCT_SOFTWARE", data: isAdmin ? records[0] : linkSoftwareMedia(records[0]) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
