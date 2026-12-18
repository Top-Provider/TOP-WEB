import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireHrOrAdmin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { auditContent } from "@/lib/audit";
import { pgSelect, pgWrite } from "@/lib/db";
import { saveSchema, tableName, activitySchema } from "@/lib/data-validation";

const HR_READABLE_TABLES = new Set(["TB_USERS", "TB_ACTIVITIES", "TBM_PROGRAM_OPTIONS"]);
const HR_WRITABLE_TABLES = new Set(["TB_USERS", "TB_ACTIVITIES"]);

export async function POST(req: NextRequest) {
  try {
    const user = await requireHrOrAdmin(req);
    const body = saveSchema.parse(await req.json());
    const table = tableName(body.table);
    if (user.role === "hr" && !HR_WRITABLE_TABLES.has(table)) {
      throw new HttpError(403, "บัญชี HR สามารถจัดการได้เฉพาะข้อมูลบุคลากรเท่านั้น");
    }
    // Rows are addressed by primary key only: a free-form condition (match, or a different idColumn)
    // could update or delete a whole table in one request.
    if (body.match !== undefined || body.idColumn !== "id") {
      throw new HttpError(400, "ระบุรายการที่จะแก้ไขหรือลบด้วย id เท่านั้น");
    }
    const action = body.action || (body.id !== undefined ? "update" : "insert");
    if ((action === "update" || action === "delete") && body.id === undefined) {
      throw new HttpError(400, "ต้องระบุ id ของรายการที่จะแก้ไขหรือลบ");
    }
    // Upsert can overwrite up to 100 existing rows at once; no admin page uses it, so HR may not.
    if (action === "upsert" && user.role !== "admin") {
      throw new HttpError(403, "บัญชีนี้ไม่มีสิทธิ์บันทึกข้อมูลแบบนี้");
    }
    if (table === "TB_ACTIVITIES" && body.data) {
      for (const row of Array.isArray(body.data) ? body.data : [body.data]) {
        (action === "update" ? activitySchema.partial() : activitySchema).parse(row);
      }
    }
    const data = await pgWrite(table, action, body.data, body.id !== undefined ? { id: body.id } : {}, "id");
    if (!data.length && ["update", "delete"].includes(action)) throw new HttpError(404, "ไม่พบรายการ");
    await auditContent(req, user, action === "insert" ? "create" : action, table, data);
    revalidatePath("/");
    return NextResponse.json({ success: true, action, table, data, count: data.length });
  } catch (error) { return apiError(error); }
}
export async function GET(req: NextRequest) {
  try {
    const user = await requireHrOrAdmin(req);
    const p = req.nextUrl.searchParams;
    const table = tableName(p.get("table") || "");
    if (user.role === "hr" && !HR_READABLE_TABLES.has(table)) {
      throw new HttpError(403, "บัญชี HR ไม่มีสิทธิ์เข้าถึงข้อมูลส่วนนี้");
    }
    const data = await pgSelect({ table, select: p.get("select") || "*", id: p.get("id") || undefined, idColumn: p.get("idColumn") || "id", orderBy: p.get("orderBy") || "id", orderDir: p.get("orderDir") === "desc" ? "desc" : "asc", limit: Number(p.get("limit") || 1000) });
    return NextResponse.json({ success: true, data, count: data.length }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return apiError(error); }
}
