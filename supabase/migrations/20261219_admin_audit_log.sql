-- Append-only trail of security-relevant back-office events (logins, 2FA, account management).
-- No foreign keys on purpose: entries must survive deletion of the accounts they mention.
BEGIN;
CREATE TABLE IF NOT EXISTS public.admin_audit_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at timestamptz NOT NULL DEFAULT now(),
  actor_id bigint,
  actor_username text,
  action text NOT NULL,
  target text,
  detail jsonb,
  ip text
);
CREATE INDEX IF NOT EXISTS admin_audit_log_at ON public.admin_audit_log(at DESC);
COMMIT;
