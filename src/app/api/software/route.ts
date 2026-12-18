import { NextRequest, NextResponse } from "next/server";
import { pgSelect } from "@/lib/db";
import { apiError } from "@/lib/api-error";
import { linkSoftwareMedia } from "@/lib/software-media";

/**
 * Public Software Solution catalog.
 * Returns every active program and every column in TB_PRODUCT_SOFTWARE.
 */
export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const requestedLimit = Number(params.get("limit") || 100);
    const limit = Number.isFinite(requestedLimit)
      ? Math.min(Math.max(Math.trunc(requestedLimit), 1), 1000)
      : 100;
    const requestedId = params.get("id");
    const id = requestedId && /^\d+$/.test(requestedId) ? requestedId : undefined;
    const slug = params.get("slug") || (requestedId && !id ? requestedId : undefined);
    const isDetailRequest = Boolean(id || slug);

    const data = await pgSelect({
      table: "TB_PRODUCT_SOFTWARE",
      // List requests only need fields for the selector. Detail requests return
      // the complete software record for the selected program.
      select: isDetailRequest
        ? "*"
        : "id,category_id,program_code,name,slug,client_subtitle,display_order,is_active",
      where: {
        is_active: true,
        ...(id ? { id } : {}),
        ...(slug ? { slug } : {}),
      },
      orderBy: "display_order",
      orderDir: "asc",
      limit: isDetailRequest ? 1 : limit,
    });

    return NextResponse.json(
      {
        success: true,
        table: "TB_PRODUCT_SOFTWARE",
        count: data.length,
        data: data.map(linkSoftwareMedia),
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      },
    );
  } catch (error) {
    return apiError(error);
  }
}
