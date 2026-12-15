-- Academy CBT Library and Question Pool topic assignment v83.
-- Store the source pool and selected source topic separately so an Academy topic
-- can use one or more individual topics without granting access to the whole pool.

ALTER TABLE public.gb_academy_programme_resources
  ADD COLUMN IF NOT EXISTS pool_topic_id uuid;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'gb_academy_programme_resources_pool_topic_id_fkey'
      AND conrelid = 'public.gb_academy_programme_resources'::regclass
  ) THEN
    ALTER TABLE public.gb_academy_programme_resources
      ADD CONSTRAINT gb_academy_programme_resources_pool_topic_id_fkey
      FOREIGN KEY (pool_topic_id) REFERENCES public.pool_topics(id) ON DELETE CASCADE;
  END IF;
END $$;

ALTER TABLE public.gb_academy_programme_resources
  DROP CONSTRAINT IF EXISTS gb_academy_programme_resources_resource_type_check;

ALTER TABLE public.gb_academy_programme_resources
  ADD CONSTRAINT gb_academy_programme_resources_resource_type_check
  CHECK (resource_type IN ('assessment','question_pool','question_bank','theory_question','assignment'));

DROP INDEX IF EXISTS public.gb_academy_programme_resources_unique_idx;
CREATE UNIQUE INDEX gb_academy_programme_resources_unique_idx
  ON public.gb_academy_programme_resources
  (
    programme_id,
    COALESCE(subject_course_id, '00000000-0000-0000-0000-000000000000'::uuid),
    COALESCE(module_id, '00000000-0000-0000-0000-000000000000'::uuid),
    resource_type,
    resource_id,
    COALESCE(pool_topic_id, '00000000-0000-0000-0000-000000000000'::uuid)
  );

-- Remove legacy whole-pool Academy assignment associations only.
-- Pool records, questions, exposure history, and student practice history are untouched.
DELETE FROM public.gb_academy_programme_resources
WHERE resource_type = 'question_pool'
  AND pool_topic_id IS NULL;

CREATE OR REPLACE FUNCTION public.gb_admin_save_academy_programme_resources(
  p_programme_id text,
  p_resources jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_item jsonb;
  v_type text;
  v_resource_id text;
  v_subject_id uuid;
  v_module_id uuid;
  v_module_raw text;
  v_pool_topic_id uuid;
  v_pool_topic_raw text;
  v_count integer := 0;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.gb_academy_programmes WHERE id = p_programme_id
  ) THEN
    RAISE EXCEPTION 'Academy programme not found.' USING ERRCODE = 'P0002';
  END IF;

  IF jsonb_typeof(coalesce(p_resources, '[]'::jsonb)) <> 'array'
     OR jsonb_array_length(coalesce(p_resources, '[]'::jsonb)) > 800 THEN
    RAISE EXCEPTION 'Programme resource selection is invalid or too large.' USING ERRCODE = '22023';
  END IF;

  -- Validate every selected resource before replacing existing assignments.
  FOR v_item IN SELECT value FROM jsonb_array_elements(coalesce(p_resources, '[]'::jsonb))
  LOOP
    v_type := coalesce(v_item->>'resourceType', '');
    v_resource_id := coalesce(v_item->>'resourceId', '');
    v_subject_id := nullif(v_item->>'subjectCourseId', '')::uuid;
    v_module_raw := coalesce(v_item->>'moduleId', '');
    v_pool_topic_raw := coalesce(v_item->>'poolTopicId', '');

    IF v_module_raw <> ''
       AND v_module_raw !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' THEN
      RAISE EXCEPTION 'A selected Academy topic identifier is invalid.' USING ERRCODE = '22023';
    END IF;
    v_module_id := nullif(v_module_raw, '')::uuid;

    IF v_pool_topic_raw <> ''
       AND v_pool_topic_raw !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' THEN
      RAISE EXCEPTION 'A selected Question Pool topic identifier is invalid.' USING ERRCODE = '22023';
    END IF;
    v_pool_topic_id := nullif(v_pool_topic_raw, '')::uuid;

    IF v_type NOT IN ('assessment', 'question_pool', 'theory_question', 'assignment')
       OR length(v_resource_id) = 0 OR length(v_resource_id) > 120 THEN
      RAISE EXCEPTION 'Invalid selected Academy learning resource.' USING ERRCODE = '22023';
    END IF;

    IF v_pool_topic_id IS NOT NULL AND v_type <> 'question_pool' THEN
      RAISE EXCEPTION 'A Question Pool topic can only be attached to a Question Pool resource.' USING ERRCODE = '22023';
    END IF;

    IF v_subject_id IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM public.gb_academy_courses c
      WHERE c.id = v_subject_id AND c.portal_programme_id = p_programme_id
    ) THEN
      RAISE EXCEPTION 'Choose a subject belonging to this programme.' USING ERRCODE = '22023';
    END IF;

    IF v_module_id IS NOT NULL AND (
      v_subject_id IS NULL OR NOT EXISTS (
        SELECT 1
        FROM public.gb_academy_modules m
        JOIN public.gb_academy_courses c ON c.id = m.course_id
        WHERE m.id = v_module_id AND m.course_id = v_subject_id
          AND c.portal_programme_id = p_programme_id
      )
    ) THEN
      RAISE EXCEPTION 'A selected Academy topic must belong to the selected subject and programme.' USING ERRCODE = '22023';
    END IF;

    IF v_type = 'assessment' THEN
      IF v_resource_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
         OR NOT EXISTS (
           SELECT 1 FROM public.quizzes q
           WHERE q.id = v_resource_id::uuid AND q.status = 'published'
         ) THEN
        RAISE EXCEPTION 'Select a published CBT test.' USING ERRCODE = '22023';
      END IF;
    ELSIF v_type = 'question_pool' THEN
      IF v_resource_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
         OR NOT EXISTS (
           SELECT 1 FROM public.question_pools q WHERE q.id = v_resource_id::uuid
         ) THEN
        RAISE EXCEPTION 'A selected Question Pool could not be found.' USING ERRCODE = '22023';
      END IF;
      IF v_pool_topic_id IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM public.pool_topics t
        WHERE t.id = v_pool_topic_id AND t.pool_id = v_resource_id::uuid
      ) THEN
        RAISE EXCEPTION 'The selected topic does not belong to the selected Question Pool.' USING ERRCODE = '22023';
      END IF;
    ELSIF v_type = 'theory_question' THEN
      IF v_resource_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
         OR NOT EXISTS (
           SELECT 1 FROM public.daily_challenges q
           WHERE q.id = v_resource_id::uuid AND q.status IN ('draft', 'published')
         ) THEN
        RAISE EXCEPTION 'A selected Theory Question could not be found or is archived.' USING ERRCODE = '22023';
      END IF;
    ELSIF v_type = 'assignment' THEN
      IF v_resource_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
         OR NOT EXISTS (
           SELECT 1 FROM public.daily_challenges q
           WHERE q.id = v_resource_id::uuid AND q.status = 'published'
         ) THEN
        RAISE EXCEPTION 'Select a published Theory Question for the assignment.' USING ERRCODE = '22023';
      END IF;
    END IF;
  END LOOP;

  DELETE FROM public.gb_academy_programme_resources
  WHERE programme_id = p_programme_id;

  FOR v_item IN SELECT value FROM jsonb_array_elements(coalesce(p_resources, '[]'::jsonb))
  LOOP
    v_type := v_item->>'resourceType';
    v_resource_id := v_item->>'resourceId';
    v_subject_id := nullif(v_item->>'subjectCourseId', '')::uuid;
    v_module_id := nullif(v_item->>'moduleId', '')::uuid;
    v_pool_topic_id := nullif(v_item->>'poolTopicId', '')::uuid;

    INSERT INTO public.gb_academy_programme_resources
      (programme_id, subject_course_id, module_id, resource_type, resource_id, pool_topic_id)
    VALUES
      (p_programme_id, v_subject_id, v_module_id, v_type, v_resource_id, v_pool_topic_id);

    v_count := v_count + 1;
  END LOOP;

  RETURN jsonb_build_object('ok', true, 'resource_count', v_count);
END;
$function$;

NOTIFY pgrst, 'reload schema';
