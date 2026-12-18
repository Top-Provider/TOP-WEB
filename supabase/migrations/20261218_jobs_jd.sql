-- Add job_description (JD) column to public."TB_JOBS"
ALTER TABLE public."TB_JOBS"
  ADD COLUMN IF NOT EXISTS job_description TEXT NOT NULL DEFAULT '';
