import { query } from "./db";
import {
  DEFAULT_JOB_POSTINGS,
  JOB_DEPARTMENTS,
  type JobDepartment,
  type PublicJob,
} from "./jobs-shared";

export { DEFAULT_JOB_POSTINGS, JOB_DEPARTMENTS, type JobDepartment, type PublicJob };

let jobsTableReady: Promise<void> | null = null;

/**
 * Ensures the TB_JOBS table exists before any admin read or write.
 */
export async function ensureJobsTable(): Promise<void> {
  if (!jobsTableReady) {
    jobsTableReady = query(
      `CREATE TABLE IF NOT EXISTS public."TB_JOBS" (
         id SERIAL PRIMARY KEY,
         title VARCHAR(300) NOT NULL,
         department VARCHAR(100) NOT NULL DEFAULT 'System',
         is_urgent BOOLEAN NOT NULL DEFAULT false,
         posted_date VARCHAR(50) NOT NULL DEFAULT '',
         location VARCHAR(300) NOT NULL DEFAULT '',
         salary VARCHAR(200) NOT NULL DEFAULT '',
         interview_type VARCHAR(300) NOT NULL DEFAULT '',
         work_location VARCHAR(300) NOT NULL DEFAULT '',
         job_description TEXT NOT NULL DEFAULT '',
         qualifications TEXT NOT NULL DEFAULT '',
         responsibilities TEXT NOT NULL DEFAULT '',
         is_active BOOLEAN NOT NULL DEFAULT true,
         created_at TIMESTAMPTZ NOT NULL DEFAULT now()
       )`
    )
      .then(() =>
        query(
          `ALTER TABLE public."TB_JOBS"
           ADD COLUMN IF NOT EXISTS job_description TEXT NOT NULL DEFAULT ''`
        )
      )
      .then(() => undefined)
      .catch((err) => {
        jobsTableReady = null;
        throw err;
      });
  }
  return jobsTableReady;
}

function normalizeDepartment(dept: string): JobDepartment {
  const matched = JOB_DEPARTMENTS.find(
    (d) => d.toLowerCase() === dept.trim().toLowerCase()
  );
  return matched ?? "System";
}

export interface JobRow {
  id: number | string;
  title: string;
  department: string;
  is_urgent: boolean;
  posted_date: string;
  location: string;
  salary: string;
  interview_type: string;
  work_location: string;
  job_description?: string;
  qualifications: string;
  responsibilities: string;
  is_active: boolean;
}

export function mapJobRow(row: JobRow): PublicJob {
  return {
    jobId: Number(row.id),
    title: String(row.title || ""),
    department: normalizeDepartment(String(row.department || "System")),
    isUrgent: Boolean(row.is_urgent),
    postedDate: String(row.posted_date || ""),
    location: String(row.location || ""),
    salary: String(row.salary || ""),
    interviewType: String(row.interview_type || ""),
    workLocation: String(row.work_location || ""),
    jobDescription: String(row.job_description || ""),
    qualifications: String(row.qualifications || ""),
    responsibilities: String(row.responsibilities || ""),
    isActive: Boolean(row.is_active),
  };
}

/**
 * Lists active jobs for the public /jobs page.
 * Never runs DDL on public page loads so SSR cannot block on schema locks.
 */
export async function listPublicJobs(): Promise<PublicJob[]> {
  try {
    const result = await query(
      `SELECT id, title, department, is_urgent, posted_date, location, salary,
              interview_type, work_location, job_description, qualifications, responsibilities, is_active
       FROM public."TB_JOBS"
       WHERE is_active = true
       ORDER BY is_urgent DESC, id DESC`
    );
    return (result.rows as JobRow[]).map(mapJobRow);
  } catch (err) {
    const code =
      typeof err === "object" && err && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (code === "42703") {
      try {
        const legacy = await query(
          `SELECT id, title, department, is_urgent, posted_date, location, salary,
                  interview_type, work_location, qualifications, responsibilities, is_active
           FROM public."TB_JOBS"
           WHERE is_active = true
           ORDER BY is_urgent DESC, id DESC`
        );
        return (legacy.rows as JobRow[]).map(mapJobRow);
      } catch {
        return DEFAULT_JOB_POSTINGS;
      }
    }
    if (code === "42P01" || code === "42501") {
      return DEFAULT_JOB_POSTINGS;
    }
    return DEFAULT_JOB_POSTINGS;
  }
}
