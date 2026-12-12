-- Gifted Brainz v64.0.0
-- Add server-only, single-use student password reset token storage.
-- Raw reset tokens are never stored; only SHA-256 hashes are persisted.

ALTER TABLE public.gb_students
  ADD COLUMN IF NOT EXISTS password_reset_token_hash text,
  ADD COLUMN IF NOT EXISTS password_reset_expires_at timestamptz;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'gb_students_password_reset_token_pair_check'
      AND conrelid = 'public.gb_students'::regclass
  ) THEN
    ALTER TABLE public.gb_students
      ADD CONSTRAINT gb_students_password_reset_token_pair_check
      CHECK (
        (password_reset_token_hash IS NULL AND password_reset_expires_at IS NULL)
        OR
        (password_reset_token_hash ~ '^[0-9a-f]{64}$' AND password_reset_expires_at IS NOT NULL)
      );
  END IF;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS gb_students_password_reset_token_hash_uidx
  ON public.gb_students (password_reset_token_hash)
  WHERE password_reset_token_hash IS NOT NULL;

COMMENT ON COLUMN public.gb_students.password_reset_token_hash IS
  'SHA-256 hash of a single-use student password reset token. The raw token is emailed once and never stored.';
COMMENT ON COLUMN public.gb_students.password_reset_expires_at IS
  'Expiry time for the active student password reset token.';

REVOKE SELECT (password_reset_token_hash, password_reset_expires_at),
       INSERT (password_reset_token_hash, password_reset_expires_at),
       UPDATE (password_reset_token_hash, password_reset_expires_at)
ON TABLE public.gb_students FROM anon, authenticated;
