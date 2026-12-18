import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, requireHrOrAdmin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { auditContent } from "@/lib/audit";
import { recordId } from "@/lib/data-validation";
import { query } from "@/lib/db";
import { ensureHospitalLogoColumn } from "@/lib/public-customers";

const customerName = z.string().trim().min(1, "กรุณาระบุชื่อโรงพยาบาล").max(300);
const logoUrlSchema = z.string().trim().max(10_000_000).nullable().optional();
const softwareUsedSchema = z.string().trim().max(500).nullable().optional();
const singleCustomerSchema = z.object({ customerName, logoUrl: logoUrlSchema, softwareUsed: softwareUsedSchema }).strict();
const createCustomerSchema = z.union([
  singleCustomerSchema,
  z
    .object({
      items: z.array(singleCustomerSchema).min(1, "กรุณาระบุโรงพยาบาลอย่างน้อย 1 แห่ง").max(100),
    })
    .strict(),
]);
const updateCustomerSchema = z
  .object({
    customerId: z.coerce.number().int().positive(),
    customerName: customerName.optional(),
    logoUrl: logoUrlSchema,
    softwareUsed: softwareUsedSchema,
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.customerName !== undefined ||
      data.logoUrl !== undefined ||
      data.softwareUsed !== undefined ||
      data.isActive !== undefined,
    {
      message: "กรุณาระบุข้อมูลที่ต้องการแก้ไข",
    }
  );

interface CustomerRow {
  id: string | number;
  name: string;
  logo_url: string | null;
  software_used: string | null;
  is_active: boolean;
  created_at: string;
}

function formatCustomer(row: CustomerRow) {
  return {
    customerId: Number(row.id),
    customerName: row.name,
    logoUrl: row.logo_url || null,
    softwareUsed: row.software_used || null,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
}

async function listCustomers(activeOnly = false) {
  await ensureHospitalLogoColumn();
  const result = await query(
    `SELECT id, name,
       CASE WHEN logo_url LIKE 'data:%' THEN '/api/customer-image/' || id ELSE logo_url END AS logo_url,
       software_used, is_active, created_at
     FROM public."TBM_HD_HOSPITALS"
     ${activeOnly ? "WHERE is_active = true" : ""}
     ORDER BY name ASC`
  );
  return (result.rows as CustomerRow[]).map(formatCustomer);
}

export async function GET(req: NextRequest) {
  try {
    await requireHrOrAdmin(req);
    const data = await listCustomers(req.nextUrl.searchParams.get("activeOnly") === "true");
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
    await ensureHospitalLogoColumn();
    const parsed = createCustomerSchema.parse(await req.json());
    const rawItems = "items" in parsed ? parsed.items : [parsed];

    // Deduplicate within batch (case-insensitive)
    const seen = new Set<string>();
    const items = rawItems.filter((item) => {
      const key = item.customerName.toLocaleLowerCase("th");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    const existingResult = await query(`SELECT lower(name) AS lname FROM public."TBM_HD_HOSPITALS"`);
    const existingSet = new Set(
      (existingResult.rows as Array<{ lname: string }>).map((r) => r.lname)
    );

    const toInsert = items.filter((item) => !existingSet.has(item.customerName.toLowerCase()));
    const skippedCount = items.length - toInsert.length;

    if (toInsert.length === 0) {
      throw new HttpError(409, "ชื่อโรงพยาบาลที่ระบุมีอยู่ในระบบแล้วทั้งหมด");
    }

    const inserted: Array<Record<string, unknown>> = [];
    for (const item of toInsert) {
      const row = await query(
        `INSERT INTO public."TBM_HD_HOSPITALS" (name, logo_url, software_used) VALUES ($1, $2, $3) RETURNING id, name`,
        [item.customerName, item.logoUrl || null, item.softwareUsed || null]
      );
      inserted.push(...row.rows);
    }
    await auditContent(req, user, "create", "TBM_HD_HOSPITALS", inserted);

    return NextResponse.json(
      {
        success: true,
        insertedCount: toInsert.length,
        skippedCount,
        data: await listCustomers(),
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
    const body = updateCustomerSchema.parse(await req.json());

    if (body.customerName !== undefined) {
      const duplicate = await query(
        `SELECT id FROM public."TBM_HD_HOSPITALS"
         WHERE lower(name) = lower($1) AND id <> $2 LIMIT 1`,
        [body.customerName, body.customerId]
      );
      if (duplicate.rowCount) throw new HttpError(409, "ชื่อโรงพยาบาลนี้มีอยู่ในระบบแล้ว");
    }

    const selfImagePath = `/api/customer-image/${body.customerId}`;
    const hasLogoUpdate =
      body.logoUrl !== undefined &&
      !(
        typeof body.logoUrl === "string" &&
        (body.logoUrl === selfImagePath || body.logoUrl.startsWith(`${selfImagePath}?`))
      );
    const hasSoftwareUpdate = body.softwareUsed !== undefined;
    const result = await query(
      `UPDATE public."TBM_HD_HOSPITALS"
       SET name = COALESCE($1, name),
           is_active = COALESCE($2, is_active),
           logo_url = CASE WHEN $3 THEN $4 ELSE logo_url END,
           software_used = CASE WHEN $5 THEN $6 ELSE software_used END
       WHERE id = $7
       RETURNING id, name`,
      [
        body.customerName ?? null,
        body.isActive ?? null,
        hasLogoUpdate,
        body.logoUrl || null,
        hasSoftwareUpdate,
        body.softwareUsed || null,
        body.customerId,
      ]
    );
    if (!result.rowCount) throw new HttpError(404, "ไม่พบลูกค้านี้");
    await auditContent(req, user, "update", "TBM_HD_HOSPITALS", result.rows);

    return NextResponse.json({ success: true, data: await listCustomers() });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await requireAdmin(req);
    await ensureHospitalLogoColumn();
    const id = recordId.parse(req.nextUrl.searchParams.get("id"));
    try {
      const result = await query(
        `DELETE FROM public."TBM_HD_HOSPITALS" WHERE id = $1 RETURNING id, name`,
        [id]
      );
      if (!result.rowCount) throw new HttpError(404, "ไม่พบลูกค้านี้");
      await auditContent(req, user, "delete", "TBM_HD_HOSPITALS", result.rows);
    } catch (err) {
      const code =
        typeof err === "object" && err && "code" in err
          ? String((err as { code?: unknown }).code)
          : "";
      if (code === "23503") {
        throw new HttpError(
          409,
          "ไม่สามารถลบลูกค้านี้ได้ เนื่องจากมีกิจกรรมอ้างอิงอยู่ (สามารถกดปิดใช้งานแทนได้)"
        );
      }
      throw err;
    }
    return NextResponse.json({ success: true, data: await listCustomers() });
  } catch (error) {
    return apiError(error);
  }
}
