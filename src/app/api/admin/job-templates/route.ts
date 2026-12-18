import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkOrigin, requireHrOrAdmin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { auditContent } from "@/lib/audit";
import { recordId } from "@/lib/data-validation";
import { query } from "@/lib/db";
import { JOB_DEPARTMENTS } from "@/lib/jobs-shared";
import { ensureJobTemplatesTable, listJobTemplates } from "@/lib/job-templates-db";

const templatePayloadSchema = z
  .object({
    templateKey: z.string().trim().max(100).default(""),
    label: z.string().trim().min(1, "กรุณาระบุชื่อแม่แบบ").max(200),
    title: z.string().trim().min(1, "กรุณาระบุชื่อตำแหน่งงาน").max(300),
    department: z.enum(JOB_DEPARTMENTS),
    jobDescription: z.string().trim().max(10000).default(""),
    qualifications: z.string().trim().max(10000).default(""),
    responsibilities: z.string().trim().max(10000).default(""),
    isActive: z.boolean().default(true),
  })
  .strict();

const updateTemplateSchema = templatePayloadSchema
  .partial()
  .extend({
    templateId: z.coerce.number().int().positive(),
  })
  .strict();

export async function GET(req: NextRequest) {
  try {
    await requireHrOrAdmin(req);
    const data = await listJobTemplates();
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
    const user = await requireHrOrAdmin(req);
    checkOrigin(req);
    await ensureJobTemplatesTable();

    const body = templatePayloadSchema.parse(await req.json());
    const inserted = await query(
      `INSERT INTO public."TB_JOB_TEMPLATES"
         (template_key, label, title, department, job_description, qualifications, responsibilities, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, label`,
      [
        body.templateKey,
        body.label,
        body.title,
        body.department,
        body.jobDescription,
        body.qualifications,
        body.responsibilities,
        body.isActive,
      ]
    );
    await auditContent(req, user, "create", "TB_JOB_TEMPLATES", inserted.rows);

    return NextResponse.json(
      { success: true, data: await listJobTemplates() },
      { status: 201 }
    );
  } catch (error) {
    return apiError(error);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await requireHrOrAdmin(req);
    checkOrigin(req);
    await ensureJobTemplatesTable();

    const body = updateTemplateSchema.parse(await req.json());
    const result = await query(
      `UPDATE public."TB_JOB_TEMPLATES"
       SET template_key = COALESCE($1, template_key),
           label = COALESCE($2, label),
           title = COALESCE($3, title),
           department = COALESCE($4, department),
           job_description = COALESCE($5, job_description),
           qualifications = COALESCE($6, qualifications),
           responsibilities = COALESCE($7, responsibilities),
           is_active = COALESCE($8, is_active),
           updated_at = now()
       WHERE id = $9
       RETURNING id, label`,
      [
        body.templateKey ?? null,
        body.label ?? null,
        body.title ?? null,
        body.department ?? null,
        body.jobDescription ?? null,
        body.qualifications ?? null,
        body.responsibilities ?? null,
        body.isActive ?? null,
        body.templateId,
      ]
    );

    if (!result.rowCount) {
      throw new HttpError(404, "ไม่พบแม่แบบ JD นี้");
    }
    await auditContent(req, user, "update", "TB_JOB_TEMPLATES", result.rows);

    return NextResponse.json({ success: true, data: await listJobTemplates() });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await requireHrOrAdmin(req);
    checkOrigin(req);
    await ensureJobTemplatesTable();

    const id = recordId.parse(req.nextUrl.searchParams.get("id"));
    const result = await query(
      `DELETE FROM public."TB_JOB_TEMPLATES" WHERE id = $1 RETURNING id, label`,
      [id]
    );
    if (!result.rowCount) {
      throw new HttpError(404, "ไม่พบแม่แบบ JD นี้");
    }
    await auditContent(req, user, "delete", "TB_JOB_TEMPLATES", result.rows);

    return NextResponse.json({ success: true, data: await listJobTemplates() });
  } catch (error) {
    return apiError(error);
  }
}
