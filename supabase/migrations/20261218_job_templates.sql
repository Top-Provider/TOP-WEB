-- Create TB_JOB_TEMPLATES table for reusable JD templates
CREATE TABLE IF NOT EXISTS public."TB_JOB_TEMPLATES" (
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
);
