
CREATE OR REPLACE FUNCTION public.gb_admin_bootstrap_counts()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $gb_admin_bootstrap_counts$
  SELECT jsonb_build_object(
    'quiz_questions',
    COALESCE((
      SELECT jsonb_agg(jsonb_build_object('quiz_id', grouped.quiz_id, 'question_count', grouped.question_count))
      FROM (
        SELECT quiz_id, count(*)::bigint AS question_count
        FROM public.questions
        WHERE quiz_id IS NOT NULL
        GROUP BY quiz_id
      ) grouped
    ), '[]'::jsonb),
    'pool_topic_questions',
    COALESCE((
      SELECT jsonb_agg(jsonb_build_object('topic_id', grouped.topic_id, 'question_count', grouped.question_count))
      FROM (
        SELECT topic_id, count(*)::bigint AS question_count
        FROM public.questions
        WHERE pool_id IS NOT NULL
          AND topic_id IS NOT NULL
          AND NOT COALESCE(needs_review, false)
        GROUP BY topic_id
      ) grouped
    ), '[]'::jsonb)
  );
$gb_admin_bootstrap_counts$;

REVOKE ALL ON FUNCTION public.gb_admin_bootstrap_counts() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gb_admin_bootstrap_counts() TO service_role;
NOTIFY pgrst, 'reload schema';
