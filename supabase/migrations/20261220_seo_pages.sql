-- Per-page SEO overrides edited from /admin/seo. A missing row means "use the defaults in code".
BEGIN;
CREATE TABLE IF NOT EXISTS public.seo_pages (
  path text PRIMARY KEY,
  title text,
  description text,
  keywords text,
  og_image text,
  no_index boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by text
);
COMMIT;
