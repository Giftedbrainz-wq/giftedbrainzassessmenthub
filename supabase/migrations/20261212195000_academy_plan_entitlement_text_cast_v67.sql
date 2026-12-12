CREATE OR REPLACE FUNCTION public.gb_admin_save_plan(
  p_plan_id uuid,
  p_name text,
  p_description text,
  p_amount_kobo bigint,
  p_duration_days integer,
  p_status text,
  p_plan_code text,
  p_assessment_ids uuid[] DEFAULT '{}'::uuid[],
  p_course_ids uuid[] DEFAULT '{}'::uuid[]
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  selected_assessments uuid[] := coalesce(p_assessment_ids, '{}'::uuid[]);
  selected_courses uuid[] := coalesce(p_course_ids, '{}'::uuid[]);
  assessment_count integer := 0;
  course_count integer := 0;
  published_assessment_count integer := 0;
  published_course_count integer := 0;
  has_subscribers boolean := false;
  current_keys text[] := '{}'::text[];
  desired_keys text[] := '{}'::text[];
  plan_row public.gb_plans%rowtype;
BEGIN
  IF length(trim(coalesce(p_name, ''))) = 0 OR length(p_name) > 120 THEN
    RAISE EXCEPTION 'Enter a plan name of up to 120 characters.' USING errcode = '22023';
  END IF;
  IF p_amount_kobo IS NULL OR p_amount_kobo <= 0 OR p_amount_kobo > 10000000000 THEN
    RAISE EXCEPTION 'Enter a valid plan amount.' USING errcode = '22023';
  END IF;
  IF p_duration_days IS NULL OR p_duration_days < 0 OR p_duration_days > 3650 THEN
    RAISE EXCEPTION 'Enter a valid plan duration.' USING errcode = '22023';
  END IF;
  IF p_status NOT IN ('draft','published','archived') THEN
    RAISE EXCEPTION 'Invalid plan status.' USING errcode = '22023';
  END IF;
  IF cardinality(selected_assessments) > 250 OR cardinality(selected_courses) > 250 THEN
    RAISE EXCEPTION 'Plan resource selection exceeds its supported limit.' USING errcode = '22023';
  END IF;
  SELECT count(distinct value) INTO assessment_count FROM unnest(selected_assessments) AS selected(value);
  SELECT count(distinct value) INTO course_count FROM unnest(selected_courses) AS selected(value);
  IF assessment_count <> cardinality(selected_assessments) OR course_count <> cardinality(selected_courses) THEN
    RAISE EXCEPTION 'Duplicate or null plan resource IDs were supplied.' USING errcode = '22023';
  END IF;
  IF assessment_count + course_count = 0 THEN
    RAISE EXCEPTION 'A paid plan must include at least one assessment or course.' USING errcode = '22023';
  END IF;

  SELECT count(*) INTO published_assessment_count
  FROM public.quizzes q
  JOIN unnest(selected_assessments) AS selected(resource_id) ON selected.resource_id = q.id
  WHERE q.status = 'published';
  SELECT count(*) INTO published_course_count
  FROM public.gb_academy_courses c
  JOIN unnest(selected_courses) AS selected(resource_id) ON selected.resource_id = c.id
  WHERE c.status = 'published';
  IF published_assessment_count <> assessment_count OR published_course_count <> course_count THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'resource_unavailable');
  END IF;

  SELECT coalesce(array_agg(resource_key ORDER BY resource_key), '{}'::text[]) INTO desired_keys
  FROM (
    SELECT 'assessment:' || value::text AS resource_key FROM unnest(selected_assessments) AS selected(value)
    UNION ALL
    SELECT 'course:' || value::text AS resource_key FROM unnest(selected_courses) AS selected(value)
  ) desired;

  IF p_plan_id IS NOT NULL THEN
    SELECT * INTO plan_row FROM public.gb_plans WHERE id = p_plan_id FOR UPDATE;
    IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_found'); END IF;
    SELECT EXISTS(SELECT 1 FROM public.gb_subscriptions WHERE plan_id = p_plan_id)
      INTO has_subscribers;
    IF has_subscribers THEN
      SELECT coalesce(array_agg(resource_key ORDER BY resource_key), '{}'::text[]) INTO current_keys
      FROM (
        SELECT resource_type || ':' || resource_id::text AS resource_key
        FROM public.gb_plan_entitlements WHERE plan_id = p_plan_id
      ) current_resources;
      IF plan_row.amount_kobo <> p_amount_kobo
        OR plan_row.duration_days <> p_duration_days
        OR current_keys <> desired_keys THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'locked');
      END IF;
    END IF;
    UPDATE public.gb_plans
      SET name = trim(p_name), description = coalesce(p_description, ''), amount_kobo = p_amount_kobo,
          currency = 'NGN', duration_days = p_duration_days, status = p_status, updated_at = now()
      WHERE id = p_plan_id
      RETURNING * INTO plan_row;
  ELSE
    IF length(trim(coalesce(p_plan_code, ''))) = 0 OR length(p_plan_code) > 120 THEN
      RAISE EXCEPTION 'A valid new plan code is required.' USING errcode = '22023';
    END IF;
    INSERT INTO public.gb_plans
      (plan_code, name, description, amount_kobo, currency, duration_days, status, created_at, updated_at)
    VALUES
      (p_plan_code, trim(p_name), coalesce(p_description, ''), p_amount_kobo, 'NGN', p_duration_days, p_status, now(), now())
    RETURNING * INTO plan_row;
  END IF;

  -- Entitlement IDs are text in v66. UUID resource identifiers are explicitly
  -- converted to text here so this existing plan manager remains compatible.
  DELETE FROM public.gb_plan_entitlements WHERE plan_id = plan_row.id;
  INSERT INTO public.gb_plan_entitlements (plan_id, resource_type, resource_id)
  SELECT plan_row.id, 'assessment', value::text FROM unnest(selected_assessments) AS selected(value);
  INSERT INTO public.gb_plan_entitlements (plan_id, resource_type, resource_id)
  SELECT plan_row.id, 'course', value::text FROM unnest(selected_courses) AS selected(value);

  RETURN jsonb_build_object('ok', true, 'plan', to_jsonb(plan_row),
    'entitlement_count', assessment_count + course_count);
END;
$function$;
