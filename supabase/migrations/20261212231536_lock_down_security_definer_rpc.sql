-- The application invokes these routines only from the protected EdgeOne API
-- with the Supabase server secret. They must not be callable as public PostgREST RPCs.
DO $migration$
DECLARE
  target_names text[] := ARRAY[
    'clear_quiz_attempts_atomic',
    'clone_quiz_cascade',
    'delete_attempt_cascade',
    'delete_pool_topic_questions_bulk',
    'delete_question_bank_bulk',
    'delete_quiz_cascade',
    'delete_quiz_questions_bulk',
    'gb_record_pool_exposure_v1',
    'gb_save_ai_questions_v3',
    'gb_save_pool_questions_v1',
    'regrade_attempt_atomic',
    'submit_attempt_atomic'
  ];
  found_count integer;
  fn record;
BEGIN
  SELECT count(*)
    INTO found_count
  FROM pg_catalog.pg_proc p
  JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public'
    AND p.prosecdef
    AND p.proname = ANY (target_names);

  IF found_count <> cardinality(target_names) THEN
    RAISE EXCEPTION
      'Expected % SECURITY DEFINER routines, found %; no permissions were changed.',
      cardinality(target_names), found_count;
  END IF;

  FOR fn IN
    SELECT n.nspname,
           p.proname,
           pg_catalog.oidvectortypes(p.proargtypes) AS argument_types
    FROM pg_catalog.pg_proc p
    JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.prosecdef
      AND p.proname = ANY (target_names)
  LOOP
    EXECUTE pg_catalog.format(
      'REVOKE ALL ON FUNCTION %I.%I(%s) FROM PUBLIC, anon, authenticated',
      fn.nspname, fn.proname, fn.argument_types
    );
    EXECUTE pg_catalog.format(
      'GRANT EXECUTE ON FUNCTION %I.%I(%s) TO service_role',
      fn.nspname, fn.proname, fn.argument_types
    );
  END LOOP;
END
$migration$;

NOTIFY pgrst, 'reload schema';
