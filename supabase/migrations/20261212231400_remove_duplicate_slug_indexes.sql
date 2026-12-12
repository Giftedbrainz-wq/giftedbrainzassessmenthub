-- These non-constraint indexes duplicate the unique indexes owned by
-- the corresponding slug UNIQUE constraints. Keep the constraints and remove
-- only the redundant copies to reduce index storage and write overhead.
DO $migration$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_constraint
    WHERE conrelid = 'public.cbt_libraries'::regclass
      AND conname = 'cbt_libraries_slug_key'
      AND contype = 'u'
  ) THEN
    RAISE EXCEPTION 'Expected cbt_libraries_slug_key unique constraint was not found.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_constraint
    WHERE conrelid = 'public.question_pools'::regclass
      AND conname = 'question_pools_slug_key'
      AND contype = 'u'
  ) THEN
    RAISE EXCEPTION 'Expected question_pools_slug_key unique constraint was not found.';
  END IF;

  DROP INDEX IF EXISTS public.cbt_libraries_slug_idx;
  DROP INDEX IF EXISTS public.question_pools_slug_idx;
END
$migration$;
