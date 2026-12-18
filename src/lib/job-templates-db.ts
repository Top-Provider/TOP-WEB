import { query } from "./db";
import { JOB_DEPARTMENTS, type JobDepartment } from "./jobs-shared";
import { JOB_TEMPLATES } from "./job-templates";

export interface JobTemplateRecord {
  templateId: number;
  templateKey: string;
  label: string;
  title: string;
  department: JobDepartment;
  jobDescription: string;
  qualifications: string;
  responsibilities: string;
  isActive: boolean;
}

interface JobTemplateRow {
  id: number | string;
  template_key: string;
  label: string;
  title: string;
  department: string;
  job_description: string;
  qualifications: string;
  responsibilities: string;
  is_active: boolean;
}

let tableReady: Promise<void> | null = null;

function normalizeDepartment(dept: string): JobDepartment {
  const matched = JOB_DEPARTMENTS.find(
    (d) => d.toLowerCase() === dept.trim().toLowerCase()
  );
  return matched ?? "System";
}

export function mapJobTemplateRow(row: JobTemplateRow): JobTemplateRecord {
  return {
    templateId: Number(row.id),
    templateKey: String(row.template_key || ""),
    label: String(row.label || ""),
    title: String(row.title || ""),
    department: normalizeDepartment(String(row.department || "System")),
    jobDescription: String(row.job_description || ""),
    qualifications: String(row.qualifications || ""),
    responsibilities: String(row.responsibilities || ""),
    isActive: Boolean(row.is_active),
  };
}

export async function ensureJobTemplatesTable(): Promise<void> {
  if (!tableReady) {
    tableReady = query(
      `CREATE TABLE IF NOT EXISTS public."TB_JOB_TEMPLATES" (
         id SERIAL PRIMARY KEY,
         template_key VARCHAR(100) NOT NULL DEFAULT '',
         label VARCHAR(200) NOT NULL,
         title VARCHAR(300) NOT NULL,
         department VARCHAR(100) NOT NULL DEFAULT 'System',
         job_description TEXT NOT NULL DEFAULT '',
         qualifications TEXT NOT NULL DEFAULT '',
         responsibilities TEXT NOT NULL DEFAULT '',
         is_active BOOLEAN NOT NULL DEFAULT true,
         created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
         updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
       )`
    )
      .then(async () => {
        const countRes = await query(`SELECT COUNT(*)::int AS cnt FROM public."TB_JOB_TEMPLATES"`);
        const count = Number(countRes.rows[0]?.cnt ?? 0);
        if (count === 0) {
          for (const tpl of JOB_TEMPLATES) {
            await query(
              `INSERT INTO public."TB_JOB_TEMPLATES"
                 (template_key, label, title, department, job_description, qualifications, responsibilities, is_active)
               VALUES ($1, $2, $3, $4, $5, $6, $7, true)`,
              [
                tpl.id,
                tpl.label,
                tpl.title,
                tpl.department,
                tpl.jobDescription,
                tpl.qualifications,
                tpl.responsibilities,
              ]
            );
          }
        }
      })
      .catch((err) => {
        tableReady = null;
        throw err;
      });
  }
  return tableReady;
}

export async function listJobTemplates(): Promise<JobTemplateRecord[]> {
  await ensureJobTemplatesTable();
  const result = await query(
    `SELECT id, template_key, label, title, department, job_description, qualifications, responsibilities, is_active
     FROM public."TB_JOB_TEMPLATES"
     ORDER BY id ASC`
  );
  return (result.rows as JobTemplateRow[]).map(mapJobTemplateRow);
}
