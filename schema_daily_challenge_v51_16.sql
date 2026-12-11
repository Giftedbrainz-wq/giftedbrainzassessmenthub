-- GIFTED BRAINZ ASSESSMENT HUB v51.16.0
-- Adds two optional, additive capabilities to the existing Theory Question
-- (daily_challenges) module:
--   1. time_limit_minutes — an admin-chosen per-attempt countdown. NULL (the
--      default) keeps a theory question untimed, exactly as before.
--   2. group_id / group_order — lets several theory questions be answered as
--      one sequential set (students move to the next question after
--      answering, the way CBT sections already work).
-- Nothing existing is renamed, dropped or made NOT NULL. Safe to run against
-- a live v51.11+ database; existing rows are unaffected (time_limit_minutes
-- stays NULL, group_id stays NULL, group_order defaults to 0).
-- RUN ONCE in the correct live Supabase project BEFORE deploying v51.16.0.
BEGIN;

ALTER TABLE public.daily_challenges
  ADD COLUMN IF NOT EXISTS time_limit_minutes integer
    CHECK (time_limit_minutes IS NULL OR time_limit_minutes BETWEEN 1 AND 300),
  ADD COLUMN IF NOT EXISTS group_id uuid,
  -- The admin's own typed set name, kept verbatim so the editor can show it
  -- back when editing a question that is already part of a set. group_id
  -- (derived from this text) is what the database actually joins/orders on.
  ADD COLUMN IF NOT EXISTS group_key text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS group_order integer NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS daily_challenges_group_idx
  ON public.daily_challenges(group_id, group_order);

COMMIT;
NOTIFY pgrst, 'reload schema';
-- Verify:
-- SELECT column_name FROM information_schema.columns
--  WHERE table_name='daily_challenges'
--    AND column_name IN ('time_limit_minutes','group_id','group_order');
