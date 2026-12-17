-- Allow 'hr' role in admin_accounts for HR back-office access (Jobs & Users only).
BEGIN;
ALTER TABLE public.admin_accounts
  DROP CONSTRAINT IF EXISTS admin_accounts_role_check;
ALTER TABLE public.admin_accounts
  ADD CONSTRAINT admin_accounts_role_check CHECK (role IN ('admin', 'hr', 'viewer'));
COMMIT;
