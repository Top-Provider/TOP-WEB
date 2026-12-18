import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkOrigin, requireHrOrAdmin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { auditContent } from "@/lib/audit";
import { recordId } from "@/lib/data-validation";
import { query } from "@/lib/db";
import {
  ensureJobsTable,
  JOB_DEPARTMENTS,
  mapJobRow,
  type JobRow,
} from "@/lib/public-jobs";

const jobPayloadSchema = z
  .object({
    title: z.string().trim().min(1, "กรุณาระบุชื่อตำแหน่งงาน").max(300),
    department: z.enum(JOB_DEPARTMENTS),
    isUrgent: z.boolean().default(false),
    postedDate: z.string().trim().max(50).default(""),
    location: z.string().trim().max(300).default(""),
    salary: z.string().trim().max(200).default(""),
    interviewType: z.string().trim().max(300).default(""),
    workLocation: z.string().trim().max(300).default(""),
    jobDescription: z.string().trim().max(10000).default(""),
    qualifications: z.string().trim().max(10000).default(""),
    responsibilities: z.string().trim().max(10000).default(""),
    isActive: z.boolean().default(true),
  })
  .strict();

const createJobSchema = z.union([
  jobPayloadSchema,
  z
    .object({
      items: z
        .array(jobPayloadSchema)
        .min(1, "กรุณาระบุตำแหน่งงานอย่างน้อย 1 รายการ")
        .max(50),
    })
    .strict(),
]);

const updateJobSchema = jobPayloadSchema
  .partial()
  .extend({
    jobId: z.coerce.number().int().positive(),
  })
  .strict();

async function listAllJobs() {
  await ensureJobsTable();
  const result = await query(
    `SELECT id, title, department, is_urgent, posted_date, location, salary,
            interview_type, work_location, job_description, qualifications, responsibilities, is_active
     FROM public."TB_JOBS"
     ORDER BY id DESC`
  );
  return (result.rows as JobRow[]).map(mapJobRow);
}

export async function GET(req: NextRequest) {
  try {
    await requireHrOrAdmin(req);
    const data = await listAllJobs();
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
    await ensureJobsTable();

    const parsed = createJobSchema.parse(await req.json());
    const items = "items" in parsed ? parsed.items : [parsed];

    const inserted: Array<Record<string, unknown>> = [];
    for (const body of items) {
      const row = await query(
        `INSERT INTO public."TB_JOBS"
           (title, department, is_urgent, posted_date, location, salary, interview_type, work_location, job_description, qualifications, responsibilities, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         RETURNING id, title`,
        [
          body.title,
          body.department,
          body.isUrgent,
          body.postedDate,
          body.location,
          body.salary,
          body.interviewType,
          body.workLocation,
          body.jobDescription,
          body.qualifications,
          body.responsibilities,
          body.isActive,
        ]
      );
      inserted.push(...row.rows);
    }
    await auditContent(req, user, "create", "TB_JOBS", inserted);

    return NextResponse.json(
      { success: true, insertedCount: items.length, data: await listAllJobs() },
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
    await ensureJobsTable();

    const body = updateJobSchema.parse(await req.json());
    const result = await query(
      `UPDATE public."TB_JOBS"
       SET title = COALESCE($1, title),
           department = COALESCE($2, department),
           is_urgent = COALESCE($3, is_urgent),
           posted_date = COALESCE($4, posted_date),
           location = COALESCE($5, location),
           salary = COALESCE($6, salary),
           interview_type = COALESCE($7, interview_type),
           work_location = COALESCE($8, work_location),
           job_description = COALESCE($9, job_description),
           qualifications = COALESCE($10, qualifications),
           responsibilities = COALESCE($11, responsibilities),
           is_active = COALESCE($12, is_active)
       WHERE id = $13
       RETURNING id, title`,
      [
        body.title ?? null,
        body.department ?? null,
        body.isUrgent ?? null,
        body.postedDate ?? null,
        body.location ?? null,
        body.salary ?? null,
        body.interviewType ?? null,
        body.workLocation ?? null,
        body.jobDescription ?? null,
        body.qualifications ?? null,
        body.responsibilities ?? null,
        body.isActive ?? null,
        body.jobId,
      ]
    );

    if (!result.rowCount) {
      throw new HttpError(404, "ไม่พบข้อมูลตำแหน่งงานนี้");
    }
    await auditContent(req, user, "update", "TB_JOBS", result.rows);

    return NextResponse.json({ success: true, data: await listAllJobs() });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await requireHrOrAdmin(req);
    checkOrigin(req);
    await ensureJobsTable();

    const id = recordId.parse(req.nextUrl.searchParams.get("id"));
    const result = await query(
      `DELETE FROM public."TB_JOBS" WHERE id = $1 RETURNING id, title`,
      [id]
    );
    if (!result.rowCount) {
      throw new HttpError(404, "ไม่พบข้อมูลตำแหน่งงานนี้");
    }
    await auditContent(req, user, "delete", "TB_JOBS", result.rows);

    return NextResponse.json({ success: true, data: await listAllJobs() });
  } catch (error) {
    return apiError(error);
  }
}
