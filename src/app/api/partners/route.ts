import { NextResponse } from "next/server";
import { apiError } from "@/lib/api-error";
import { listPublicPartners } from "@/lib/public-partners";

export async function GET() {
  try {
    const data = await listPublicPartners();
    return NextResponse.json(
      { success: true, data, count: data.length },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return apiError(error);
  }
}
