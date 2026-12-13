-- These 11 tables still carried Postgres' default anon/authenticated table
-- grants (SELECT/INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER) from
-- before this project started explicitly revoking them on new tables. RLS is
-- enabled with no policies on every one of them, which blocks anon and
-- authenticated today -- but that protection depends entirely on nobody ever
-- adding a policy later. The application only ever reaches these tables
-- through edge-functions/api/index.js using the service role key, which
-- already has its own independent grants, so removing the anon/authenticated
-- grants changes nothing the app relies on; it just removes a stale credential
-- that a future RLS policy could otherwise turn into public read/write access
-- to exam questions, answer keys, attempts and attempt answers.
DO $migration$
DECLARE
  target_names text[] := ARRAY[
    'attempt_answers',
    'attempts',
    'cbt_libraries',
    'cbt_library_items',
    'eduspace_device_links',
    'passages',
    'pool_topics',
    'question_pools',
    'questions',
    'quiz_sections',
    'quizzes'
  ];
  found_count integer;
  rls_count integer;
  tbl record;
BEGIN
  SELECT count(*) INTO found_count
  FROM pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relname = ANY (target_names);

  IF found_count <> cardinality(target_names) THEN
    RAISE EXCEPTION
      'Expected % tables, found %; no permissions were changed.',
      cardinality(target_names), found_count;
  END IF;

  SELECT count(*) INTO rls_count
  FROM pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relname = ANY (target_names)
    AND c.relrowsecurity;

  IF rls_count <> cardinality(target_names) THEN
    RAISE EXCEPTION
      'Expected RLS enabled on all % target tables, found % with RLS enabled; no permissions were changed.',
      cardinality(target_names), rls_count;
  END IF;

  FOR tbl IN SELECT unnest(target_names) AS name
  LOOP
    EXECUTE pg_catalog.format(
      'REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated',
      tbl.name
    );
    EXECUTE pg_catalog.format(
      'GRANT ALL ON TABLE public.%I TO service_role',
      tbl.name
    );
  END LOOP;
END
$migration$;

NOTIFY pgrst, 'reload schema';
