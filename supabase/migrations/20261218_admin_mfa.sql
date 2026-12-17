-- Mandatory 2FA (TOTP authenticator app + recovery codes) for back-office accounts.
BEGIN;

-- One-time: sessions issued before 2FA existed never passed a second factor, so revoke them.
DO $$
BEGIN
  IF to_regclass('public.admin_totp') IS NULL THEN
    DELETE FROM public.admin_sessions;
  END IF;
END $$;

-- One TOTP authenticator per account. The secret is AES-256-GCM encrypted by the app (MFA_ENCRYPTION_KEY).
-- last_step is the last accepted 30-second time step: it blocks replay of an already-used code.
CREATE TABLE IF NOT EXISTS public.admin_totp (
  account_id bigint PRIMARY KEY REFERENCES public.admin_accounts(id) ON DELETE CASCADE,
  secret_enc text NOT NULL,
  last_step bigint NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Short-lived state between "password OK" and "second factor OK" (and for authenticator rotation).
-- For enroll/add, `challenge` holds the encrypted pending TOTP secret until the first code is confirmed.
CREATE TABLE IF NOT EXISTS public.admin_mfa_challenges (
  token_hash text PRIMARY KEY,
  account_id bigint NOT NULL REFERENCES public.admin_accounts(id) ON DELETE CASCADE,
  purpose text NOT NULL CHECK (purpose IN ('login', 'enroll', 'rotate')),
  challenge text,
  attempts integer NOT NULL DEFAULT 0,
  setup_verified boolean NOT NULL DEFAULT false,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_mfa_challenges_expiry ON public.admin_mfa_challenges(expires_at);

-- One-time recovery codes (stored as SHA-256 hashes, shown to the user once).
CREATE TABLE IF NOT EXISTS public.admin_recovery_codes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  account_id bigint NOT NULL REFERENCES public.admin_accounts(id) ON DELETE CASCADE,
  code_hash text NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (account_id, code_hash)
);

-- Operator-issued one-time enrollment codes. Required to enroll the FIRST authenticator, so a stolen
-- password alone can never be used to enroll an attacker's device.
CREATE TABLE IF NOT EXISTS public.admin_mfa_setup_codes (
  code_hash text PRIMARY KEY,
  account_id bigint NOT NULL REFERENCES public.admin_accounts(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- open_enrollment: the account may enroll its first authenticator without a typed setup code
-- (used when an admin creates a user: the random initial password is the only first-login secret, so the
-- user must choose a new password during enrollment and the window is short).
ALTER TABLE public.admin_mfa_setup_codes ADD COLUMN IF NOT EXISTS open_enrollment boolean NOT NULL DEFAULT false;
ALTER TABLE public.admin_mfa_challenges ADD COLUMN IF NOT EXISTS must_change_password boolean NOT NULL DEFAULT false;

COMMIT;
