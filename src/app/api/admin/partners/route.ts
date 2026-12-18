import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { auditContent } from "@/lib/audit";
import { recordId } from "@/lib/data-validation";
import { query } from "@/lib/db";
import { ensurePartnersTable } from "@/lib/public-partners";

const partnerName = z.string().trim().min(1, "กรุณาระบุชื่อ Partner").max(300);
const logoUrlSchema = z.string().trim().max(10_000_000).nullable().optional();
const singlePartnerSchema = z.object({ partnerName, logoUrl: logoUrlSchema }).strict();
const createPartnerSchema = z.union([
  singlePartnerSchema,
  z
    .object({
      items: z.array(singlePartnerSchema).min(1, "กรุณาระบุ Partner อย่างน้อย 1 รายการ").max(100),
    })
    .strict(),
]);
const updatePartnerSchema = z
  .object({
    partnerId: z.coerce.number().int().positive(),
    partnerName: partnerName.optional(),
    logoUrl: logoUrlSchema,
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.partnerName !== undefined ||
      data.logoUrl !== undefined ||
      data.isActive !== undefined,
    {
      message: "กรุณาระบุข้อมูลที่ต้องการแก้ไข",
    }
  );

interface PartnerRow {
  id: string | number;
  name: string;
  logo_url: string | null;
  is_active: boolean;
  created_at: string;
}

function formatPartner(row: PartnerRow) {
  return {
    partnerId: Number(row.id),
    partnerName: row.name,
    logoUrl: row.logo_url || null,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
}

async function listPartners(activeOnly = false) {
  await ensurePartnersTable();
  const result = await query(
    `SELECT id, name,
       CASE
         WHEN logo_url LIKE 'data:%' THEN '/api/partner-image/' || id || '?v=' || substr(md5(logo_url), 1, 8)
         ELSE logo_url
       END AS logo_url,
       is_active, created_at
     FROM public."TB_PARTNERS"
     ${activeOnly ? "WHERE is_active = true" : ""}
     ORDER BY id ASC`
  );
  return (result.rows as PartnerRow[]).map(formatPartner);
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const data = await listPartners(req.nextUrl.searchParams.get("activeOnly") === "true");
    return NextResponse.json(
      { success: true, data },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAdmin(req);
    await ensurePartnersTable();
    const parsed = createPartnerSchema.parse(await req.json());
    const rawItems = "items" in parsed ? parsed.items : [parsed];

    const seen = new Set<string>();
    const items = rawItems.filter((item) => {
      const key = item.partnerName.toLocaleLowerCase("th");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    const existingResult = await query(`SELECT lower(name) AS lname FROM public."TB_PARTNERS"`);
    const existingSet = new Set(
      (existingResult.rows as Array<{ lname: string }>).map((r) => r.lname)
    );

    const toInsert = items.filter((item) => !existingSet.has(item.partnerName.toLowerCase()));
    const skippedCount = items.length - toInsert.length;

    if (toInsert.length === 0) {
      throw new HttpError(409, "ชื่อ Partner ที่ระบุมีอยู่ในระบบแล้วทั้งหมด");
    }

    const inserted: Array<Record<string, unknown>> = [];
    for (const item of toInsert) {
      const row = await query(
        `INSERT INTO public."TB_PARTNERS" (name, logo_url) VALUES ($1, $2) RETURNING id, name`,
        [item.partnerName, item.logoUrl || null]
      );
      inserted.push(...row.rows);
    }
    await auditContent(req, user, "create", "TB_PARTNERS", inserted);

    return NextResponse.json(
      {
        success: true,
        insertedCount: toInsert.length,
        skippedCount,
        data: await listPartners(),
      },
      { status: 201 }
    );
  } catch (error) {
    return apiError(error);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await requireAdmin(req);
    await ensurePartnersTable();
    const body = updatePartnerSchema.parse(await req.json());

    if (body.partnerName !== undefined) {
      const duplicate = await query(
        `SELECT id FROM public."TB_PARTNERS"
         WHERE lower(name) = lower($1) AND id <> $2 LIMIT 1`,
        [body.partnerName, body.partnerId]
      );
      if (duplicate.rowCount) throw new HttpError(409, "ชื่อ Partner นี้มีอยู่ในระบบแล้ว");
    }

    const selfImagePath = `/api/partner-image/${body.partnerId}`;
    const hasLogoUpdate =
      body.logoUrl !== undefined &&
      !(
        typeof body.logoUrl === "string" &&
        (body.logoUrl === selfImagePath || body.logoUrl.startsWith(`${selfImagePath}?`))
      );
    const result = await query(
      `UPDATE public."TB_PARTNERS"
       SET name = COALESCE($1, name),
           is_active = COALESCE($2, is_active),
           logo_url = CASE WHEN $3 THEN $4 ELSE logo_url END
       WHERE id = $5
       RETURNING id, name`,
      [
        body.partnerName ?? null,
        body.isActive ?? null,
        hasLogoUpdate,
        body.logoUrl || null,
        body.partnerId,
      ]
    );
    if (!result.rowCount) throw new HttpError(404, "ไม่พบข้อมูล Partner นี้");
    await auditContent(req, user, "update", "TB_PARTNERS", result.rows);

    return NextResponse.json({ success: true, data: await listPartners() });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await requireAdmin(req);
    await ensurePartnersTable();
    const id = recordId.parse(req.nextUrl.searchParams.get("id"));
    const result = await query(`DELETE FROM public."TB_PARTNERS" WHERE id = $1 RETURNING id, name`, [id]);
    if (!result.rowCount) throw new HttpError(404, "ไม่พบข้อมูล Partner นี้");
    await auditContent(req, user, "delete", "TB_PARTNERS", result.rows);
    return NextResponse.json({ success: true, data: await listPartners() });
  } catch (error) {
    return apiError(error);
  }
}
