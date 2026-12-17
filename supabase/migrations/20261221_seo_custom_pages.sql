-- Admin-created SEO entries (paths that are not in the built-in list).
BEGIN;
ALTER TABLE public.seo_pages ADD COLUMN IF NOT EXISTS label text;
ALTER TABLE public.seo_pages ADD COLUMN IF NOT EXISTS is_custom boolean NOT NULL DEFAULT false;
COMMIT;
