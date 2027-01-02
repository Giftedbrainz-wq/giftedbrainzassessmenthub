-- Academy flashcard sets and type-specific live-class metadata (v89).
-- New flashcard content is stored relationally. Existing Academy resources remain intact.

ALTER TABLE public.gb_academy_lessons
  ADD COLUMN IF NOT EXISTS platform text NOT NULL DEFAULT '';

ALTER TABLE public.gb_academy_lessons
  DROP CONSTRAINT IF EXISTS gb_academy_lessons_platform_check;

ALTER TABLE public.gb_academy_lessons
  ADD CONSTRAINT gb_academy_lessons_platform_check
  CHECK (platform IN ('', 'WhatsApp', 'Telegram', 'Zoom', 'Google Meet', 'Other'));

CREATE TABLE IF NOT EXISTS public.gb_flashcard_sets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  exam text NOT NULL,
  subject text NOT NULL,
  topic text NOT NULL,
  source_material text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT gb_flashcard_sets_title_check CHECK (length(trim(title)) BETWEEN 2 AND 180),
  CONSTRAINT gb_flashcard_sets_exam_check CHECK (length(trim(exam)) BETWEEN 2 AND 80),
  CONSTRAINT gb_flashcard_sets_subject_check CHECK (length(trim(subject)) BETWEEN 2 AND 120),
  CONSTRAINT gb_flashcard_sets_topic_check CHECK (length(trim(topic)) BETWEEN 2 AND 180),
  CONSTRAINT gb_flashcard_sets_status_check CHECK (status IN ('draft', 'approved', 'archived'))
);

CREATE TABLE IF NOT EXISTS public.gb_flashcards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  flashcard_set_id uuid NOT NULL REFERENCES public.gb_flashcard_sets(id) ON DELETE CASCADE,
  front text NOT NULL,
  back text NOT NULL,
  explanation text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT gb_flashcards_front_check CHECK (length(trim(front)) BETWEEN 1 AND 5000),
  CONSTRAINT gb_flashcards_back_check CHECK (length(trim(back)) BETWEEN 1 AND 5000),
  CONSTRAINT gb_flashcards_explanation_check CHECK (length(explanation) <= 8000),
  CONSTRAINT gb_flashcards_sort_order_check CHECK (sort_order BETWEEN 0 AND 10000)
);

CREATE INDEX IF NOT EXISTS gb_flashcard_sets_status_subject_idx
  ON public.gb_flashcard_sets (status, exam, subject, topic);

CREATE INDEX IF NOT EXISTS gb_flashcards_set_order_idx
  ON public.gb_flashcards (flashcard_set_id, sort_order, id);

ALTER TABLE public.gb_flashcard_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gb_flashcards ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.gb_flashcard_sets FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.gb_flashcards FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.gb_flashcard_sets TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.gb_flashcards TO service_role;

-- Flashcard sets are a topic-level Academy resource. Do not allow an unapproved
-- set, or a set tagged for a different subject/topic, to be attached.
ALTER TABLE public.gb_academy_programme_resources
  DROP CONSTRAINT IF EXISTS gb_academy_programme_resources_resource_type_check;

ALTER TABLE public.gb_academy_programme_resources
  ADD CONSTRAINT gb_academy_programme_resources_resource_type_check
  CHECK (resource_type IN ('assessment','question_pool','question_bank','theory_question','assignment','flashcard_set'));

CREATE OR REPLACE FUNCTION public.gb_admin_save_academy_programme_resources(
  p_programme_id text,
  p_resources jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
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

    IF v_type NOT IN ('assessment','question_pool','theory_question','assignment','flashcard_set')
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
      IF v_pool_topic_id IS NULL THEN
        RAISE EXCEPTION 'Select a topic within the Question Pool. The entire Question Pool cannot be assigned.' USING ERRCODE = '22023';
      END IF;
      IF v_resource_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
         OR NOT EXISTS (
           SELECT 1 FROM public.question_pools q WHERE q.id = v_resource_id::uuid
         ) THEN
        RAISE EXCEPTION 'A selected Question Pool could not be found.' USING ERRCODE = '22023';
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM public.pool_topics t
        WHERE t.id = v_pool_topic_id AND t.pool_id = v_resource_id::uuid
      ) THEN
        RAISE EXCEPTION 'The selected topic does not belong to the selected Question Pool.' USING ERRCODE = '22023';
      END IF;
    ELSIF v_type = 'theory_question' THEN
      IF v_resource_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
         OR NOT EXISTS (
           SELECT 1 FROM public.daily_challenges q
           WHERE q.id = v_resource_id::uuid AND q.status IN ('draft','published')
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
    ELSIF v_type = 'flashcard_set' THEN
      IF v_resource_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
         OR v_subject_id IS NULL OR v_module_id IS NULL
         OR NOT EXISTS (
           SELECT 1
           FROM public.gb_flashcard_sets fs
           JOIN public.gb_academy_courses c ON c.id = v_subject_id
           JOIN public.gb_academy_modules m ON m.id = v_module_id AND m.course_id = c.id
           WHERE fs.id = v_resource_id::uuid
             AND fs.status = 'approved'
             AND lower(trim(fs.subject)) = lower(trim(c.title))
             AND lower(trim(fs.topic)) = lower(trim(m.title))
         ) THEN
        RAISE EXCEPTION 'Choose an approved flashcard set that matches this subject and topic.' USING ERRCODE = '22023';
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

CREATE OR REPLACE FUNCTION public.gb_admin_save_flashcard_set(
  p_set_id uuid,
  p_title text,
  p_description text,
  p_exam text,
  p_subject text,
  p_topic text,
  p_source_material text,
  p_status text,
  p_cards jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_set_id uuid;
  v_set public.gb_flashcard_sets%rowtype;
  v_card jsonb;
  v_card_id uuid;
  v_requested_card_id uuid;
  v_front text;
  v_back text;
  v_explanation text;
  v_position integer;
  v_kept_ids uuid[] := ARRAY[]::uuid[];
  v_count integer := 0;
  v_now timestamptz := now();
BEGIN
  IF length(trim(coalesce(p_title,''))) < 2 OR length(p_title) > 180
     OR length(trim(coalesce(p_exam,''))) < 2 OR length(p_exam) > 80
     OR length(trim(coalesce(p_subject,''))) < 2 OR length(p_subject) > 120
     OR length(trim(coalesce(p_topic,''))) < 2 OR length(p_topic) > 180
     OR length(coalesce(p_description,'')) > 2500
     OR length(coalesce(p_source_material,'')) > 30000 THEN
    RAISE EXCEPTION 'Enter a title and valid examination, subject and topic details.' USING ERRCODE = '22023';
  END IF;

  IF coalesce(p_status,'') NOT IN ('draft','approved','archived') THEN
    RAISE EXCEPTION 'Choose Draft, Approved or Archived status.' USING ERRCODE = '22023';
  END IF;

  IF jsonb_typeof(coalesce(p_cards,'[]'::jsonb)) <> 'array'
     OR jsonb_array_length(coalesce(p_cards,'[]'::jsonb)) < 1
     OR jsonb_array_length(coalesce(p_cards,'[]'::jsonb)) > 200 THEN
    RAISE EXCEPTION 'A flashcard set must contain between 1 and 200 cards.' USING ERRCODE = '22023';
  END IF;

  IF p_set_id IS NULL THEN
    INSERT INTO public.gb_flashcard_sets
      (title,description,exam,subject,topic,source_material,status,created_at,updated_at)
    VALUES
      (trim(p_title),coalesce(p_description,''),trim(p_exam),trim(p_subject),trim(p_topic),
       coalesce(p_source_material,''),p_status,v_now,v_now)
    RETURNING id INTO v_set_id;
  ELSE
    SELECT * INTO v_set
    FROM public.gb_flashcard_sets
    WHERE id = p_set_id
    FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Flashcard set not found.' USING ERRCODE = 'P0002';
    END IF;
    v_set_id := p_set_id;
    UPDATE public.gb_flashcard_sets SET
      title=trim(p_title),description=coalesce(p_description,''),exam=trim(p_exam),
      subject=trim(p_subject),topic=trim(p_topic),source_material=coalesce(p_source_material,''),
      status=p_status,updated_at=v_now
    WHERE id=v_set_id;
  END IF;

  FOR v_card IN SELECT value FROM jsonb_array_elements(coalesce(p_cards,'[]'::jsonb))
  LOOP
    v_front := trim(coalesce(v_card->>'front',''));
    v_back := trim(coalesce(v_card->>'back',''));
    v_explanation := coalesce(v_card->>'explanation','');
    v_position := coalesce(nullif(v_card->>'sortOrder','')::integer,v_count+1);
    IF length(v_front) < 1 OR length(v_front) > 5000
       OR length(v_back) < 1 OR length(v_back) > 5000
       OR length(v_explanation) > 8000
       OR v_position < 0 OR v_position > 10000 THEN
      RAISE EXCEPTION 'Every flashcard needs a front, a back and a valid display order.' USING ERRCODE = '22023';
    END IF;

    IF coalesce(v_card->>'id','') <> '' THEN
      IF (v_card->>'id') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' THEN
        RAISE EXCEPTION 'A flashcard identifier is invalid.' USING ERRCODE = '22023';
      END IF;
      v_requested_card_id := (v_card->>'id')::uuid;
      UPDATE public.gb_flashcards SET
        front=v_front,back=v_back,explanation=v_explanation,
        sort_order=v_position,updated_at=v_now
      WHERE id=v_requested_card_id AND flashcard_set_id=v_set_id
      RETURNING id INTO v_card_id;
      IF NOT FOUND THEN
        RAISE EXCEPTION 'A selected flashcard does not belong to this set.' USING ERRCODE = '22023';
      END IF;
    ELSE
      INSERT INTO public.gb_flashcards
        (flashcard_set_id,front,back,explanation,sort_order,created_at,updated_at)
      VALUES
        (v_set_id,v_front,v_back,v_explanation,v_position,v_now,v_now)
      RETURNING id INTO v_card_id;
    END IF;

    v_kept_ids := array_append(v_kept_ids,v_card_id);
    v_count := v_count + 1;
  END LOOP;

  DELETE FROM public.gb_flashcards
  WHERE flashcard_set_id=v_set_id AND NOT (id = ANY(v_kept_ids));

  SELECT * INTO v_set FROM public.gb_flashcard_sets WHERE id=v_set_id;
  RETURN jsonb_build_object(
    'set',to_jsonb(v_set),
    'cards',coalesce((
      SELECT jsonb_agg(to_jsonb(c) ORDER BY c.sort_order,c.id)
      FROM public.gb_flashcards c WHERE c.flashcard_set_id=v_set_id
    ),'[]'::jsonb)
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.gb_admin_save_academy_programme_resources(text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gb_admin_save_academy_programme_resources(text,jsonb) TO service_role;

REVOKE ALL ON FUNCTION public.gb_admin_save_flashcard_set(uuid,text,text,text,text,text,text,text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gb_admin_save_flashcard_set(uuid,text,text,text,text,text,text,text,jsonb) TO service_role;

NOTIFY pgrst, 'reload schema';
