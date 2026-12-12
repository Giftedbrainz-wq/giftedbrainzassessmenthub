-- Gifted Brainz Academy programme model, programme-linked resources and topic completion.
-- Existing Academy records are preserved. Courses remain subjects, modules become topics,
-- and lessons remain learning resources.

CREATE TABLE IF NOT EXISTS public.gb_academy_programmes (
  id text PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  details text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','published','archived')),
  access_mode text NOT NULL DEFAULT 'public'
    CHECK (access_mode IN ('public','private')),
  price_kobo bigint NOT NULL DEFAULT 0 CHECK (price_kobo >= 0),
  currency text NOT NULL DEFAULT 'NGN' CHECK (currency = 'NGN'),
  subscription_days integer NOT NULL DEFAULT 0
    CHECK (subscription_days BETWEEN 0 AND 3650),
  duration_label text NOT NULL DEFAULT '',
  cta_label text NOT NULL DEFAULT 'Enrolment information',
  cta_url text NOT NULL DEFAULT '',
  outline jsonb NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(outline) = 'array'),
  plan_id uuid NULL REFERENCES public.gb_plans(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT gb_academy_programmes_private_price_check
    CHECK (access_mode <> 'private' OR (price_kobo > 0 AND subscription_days > 0))
);

CREATE TABLE IF NOT EXISTS public.gb_academy_programme_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  programme_id text NOT NULL REFERENCES public.gb_academy_programmes(id) ON DELETE CASCADE,
  subject_course_id uuid NULL REFERENCES public.gb_academy_courses(id) ON DELETE CASCADE,
  resource_type text NOT NULL
    CHECK (resource_type IN ('assessment','question_pool','question_bank')),
  resource_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS gb_academy_programme_resources_unique_idx
  ON public.gb_academy_programme_resources
  (programme_id, COALESCE(subject_course_id, '00000000-0000-0000-0000-000000000000'::uuid), resource_type, resource_id);
CREATE INDEX IF NOT EXISTS gb_academy_programme_resources_resource_idx
  ON public.gb_academy_programme_resources(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS gb_academy_programme_resources_programme_idx
  ON public.gb_academy_programme_resources(programme_id, subject_course_id);

ALTER TABLE public.gb_academy_modules
  ADD COLUMN IF NOT EXISTS is_completed boolean NOT NULL DEFAULT false;
ALTER TABLE public.gb_academy_modules
  ADD COLUMN IF NOT EXISTS completed_at timestamptz NULL;
ALTER TABLE public.gb_academy_modules
  ADD COLUMN IF NOT EXISTS completed_by text NOT NULL DEFAULT '';

ALTER TABLE public.gb_plan_entitlements
  DROP CONSTRAINT IF EXISTS gb_plan_entitlements_resource_type_check;
ALTER TABLE public.gb_plan_entitlements
  ADD CONSTRAINT gb_plan_entitlements_resource_type_check
  CHECK (resource_type = ANY (ARRAY[
    'assessment'::text,
    'course'::text,
    'programme'::text,
    'question_pool'::text,
    'question_bank'::text
  ]));

ALTER TABLE public.gb_academy_programmes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gb_academy_programme_resources ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.gb_academy_programmes FROM anon, authenticated;
REVOKE ALL ON TABLE public.gb_academy_programme_resources FROM anon, authenticated;
GRANT ALL ON TABLE public.gb_academy_programmes TO service_role;
GRANT ALL ON TABLE public.gb_academy_programme_resources TO service_role;

-- Import existing Portal Manager programmes without changing their public visibility,
-- pricing or enrolments. New subscription fields start as public/free until configured.
INSERT INTO public.gb_academy_programmes
  (id, name, description, details, image_url, status, duration_label, cta_label, cta_url, outline)
SELECT
  COALESCE(NULLIF(p->>'id',''), 'programme-' || gen_random_uuid()::text),
  COALESCE(NULLIF(p->>'name',''), 'Untitled programme'),
  COALESCE(p->>'description',''),
  COALESCE(p->>'details',''),
  COALESCE(p->>'imageUrl',''),
  CASE WHEN p->>'status' = 'published' THEN 'published' ELSE 'draft' END,
  COALESCE(p->>'duration',''),
  COALESCE(NULLIF(p->>'ctaLabel',''), 'Enrolment information'),
  COALESCE(p->>'ctaUrl',''),
  CASE WHEN jsonb_typeof(p->'outline') = 'array' THEN p->'outline' ELSE '[]'::jsonb END
FROM public.app_settings s
CROSS JOIN LATERAL jsonb_array_elements(
  COALESCE((s.value::jsonb)->'programmes', '[]'::jsonb)
) p
WHERE s.key = 'portal_config'
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  details = EXCLUDED.details,
  image_url = CASE
    WHEN public.gb_academy_programmes.image_url = '' THEN EXCLUDED.image_url
    ELSE public.gb_academy_programmes.image_url
  END,
  status = EXCLUDED.status,
  duration_label = EXCLUDED.duration_label,
  cta_label = EXCLUDED.cta_label,
  cta_url = EXCLUDED.cta_url,
  outline = EXCLUDED.outline,
  updated_at = now();

-- A private programme owns one reusable plan. Its plan entitlement is the server-side
-- access gate; changing price or term is blocked after payment/subscription records exist.
CREATE OR REPLACE FUNCTION public.gb_admin_save_academy_programme(
  p_programme_id text,
  p_name text,
  p_description text,
  p_details text,
  p_image_url text,
  p_status text,
  p_access_mode text,
  p_price_kobo bigint,
  p_subscription_days integer,
  p_duration_label text,
  p_cta_label text,
  p_cta_url text,
  p_outline jsonb
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_programme public.gb_academy_programmes%rowtype;
  v_plan public.gb_plans%rowtype;
  v_plan_code text;
  v_has_records boolean := false;
BEGIN
  IF length(trim(coalesce(p_programme_id,''))) < 2 OR length(p_programme_id) > 100
    OR p_programme_id !~ '^[a-zA-Z0-9][a-zA-Z0-9_-]*$' THEN
    RAISE EXCEPTION 'Invalid Academy programme identifier.' USING ERRCODE='22023';
  END IF;
  IF length(trim(coalesce(p_name,''))) = 0 OR length(p_name) > 120 THEN
    RAISE EXCEPTION 'Enter a programme name of up to 120 characters.' USING ERRCODE='22023';
  END IF;
  IF length(coalesce(p_description,'')) > 2500 OR length(coalesce(p_details,'')) > 12000
    OR length(coalesce(p_image_url,'')) > 1000000 OR length(coalesce(p_cta_label,'')) > 80
    OR length(coalesce(p_cta_url,'')) > 1200 OR length(coalesce(p_duration_label,'')) > 100 THEN
    RAISE EXCEPTION 'One or more programme fields exceed their supported length.' USING ERRCODE='22023';
  END IF;
  IF p_status NOT IN ('draft','published','archived') OR p_access_mode NOT IN ('public','private') THEN
    RAISE EXCEPTION 'Choose a valid programme status and access mode.' USING ERRCODE='22023';
  END IF;
  IF p_access_mode = 'private' AND (
    coalesce(p_price_kobo,0) <= 0 OR coalesce(p_subscription_days,0) < 1
    OR p_subscription_days > 3650
  ) THEN
    RAISE EXCEPTION 'A private programme needs a price above zero and a subscription period between 1 and 3,650 days.' USING ERRCODE='22023';
  END IF;
  IF p_access_mode = 'public' AND coalesce(p_price_kobo,0) <> 0 THEN
    RAISE EXCEPTION 'Public programmes must have a zero subscription price.' USING ERRCODE='22023';
  END IF;
  IF coalesce(p_price_kobo,0) < 0 OR coalesce(p_subscription_days,0) < 0
    OR coalesce(p_subscription_days,0) > 3650 THEN
    RAISE EXCEPTION 'Invalid programme price or duration.' USING ERRCODE='22023';
  END IF;
  IF coalesce(jsonb_typeof(p_outline),'array') <> 'array' THEN
    RAISE EXCEPTION 'Programme outline must be a list.' USING ERRCODE='22023';
  END IF;

  INSERT INTO public.gb_academy_programmes
    (id,name,description,details,image_url,status,access_mode,price_kobo,currency,
     subscription_days,duration_label,cta_label,cta_url,outline,created_at,updated_at)
  VALUES
    (p_programme_id,trim(p_name),coalesce(p_description,''),coalesce(p_details,''),
     coalesce(p_image_url,''),p_status,p_access_mode,coalesce(p_price_kobo,0),'NGN',
     coalesce(p_subscription_days,0),coalesce(p_duration_label,''),
     coalesce(nullif(p_cta_label,''),'Enrolment information'),coalesce(p_cta_url,''),
     coalesce(p_outline,'[]'::jsonb),now(),now())
  ON CONFLICT (id) DO UPDATE SET
    name=EXCLUDED.name, description=EXCLUDED.description, details=EXCLUDED.details,
    image_url=EXCLUDED.image_url, status=EXCLUDED.status, access_mode=EXCLUDED.access_mode,
    price_kobo=EXCLUDED.price_kobo, currency=EXCLUDED.currency,
    subscription_days=EXCLUDED.subscription_days, duration_label=EXCLUDED.duration_label,
    cta_label=EXCLUDED.cta_label, cta_url=EXCLUDED.cta_url, outline=EXCLUDED.outline,
    updated_at=now()
  RETURNING * INTO v_programme;

  v_plan_code := 'GB-ACADEMY-' || upper(substr(md5(p_programme_id),1,16));
  SELECT * INTO v_plan FROM public.gb_plans WHERE plan_code=v_plan_code FOR UPDATE;

  IF p_access_mode = 'private' THEN
    IF FOUND THEN
      SELECT EXISTS (
        SELECT 1 FROM public.gb_subscriptions s WHERE s.plan_id=v_plan.id
        UNION ALL
        SELECT 1 FROM public.gb_payments pay
        JOIN public.gb_subscriptions s ON s.id=pay.subscription_id
        WHERE s.plan_id=v_plan.id
      ) INTO v_has_records;
      IF v_has_records AND (
        v_plan.amount_kobo <> p_price_kobo OR v_plan.duration_days <> p_subscription_days
      ) THEN
        RAISE EXCEPTION 'This programme already has payment or subscription records. Its price and period are locked; create a new programme version to change them.' USING ERRCODE='23514';
      END IF;
      UPDATE public.gb_plans SET
        name=left(trim(p_name) || ' access',120),
        description=left(coalesce(p_description,''),1200),
        amount_kobo=p_price_kobo,
        currency='NGN',
        duration_days=p_subscription_days,
        status=CASE WHEN p_status='published' THEN 'published' WHEN p_status='archived' THEN 'archived' ELSE 'draft' END,
        updated_at=now()
      WHERE id=v_plan.id
      RETURNING * INTO v_plan;
    ELSE
      INSERT INTO public.gb_plans
        (plan_code,name,description,amount_kobo,currency,duration_days,status,created_at,updated_at)
      VALUES
        (v_plan_code,left(trim(p_name) || ' access',120),left(coalesce(p_description,''),1200),
         p_price_kobo,'NGN',p_subscription_days,
         CASE WHEN p_status='published' THEN 'published' WHEN p_status='archived' THEN 'archived' ELSE 'draft' END,
         now(),now())
      RETURNING * INTO v_plan;
    END IF;
    INSERT INTO public.gb_plan_entitlements(plan_id,resource_type,resource_id)
    VALUES(v_plan.id,'programme',p_programme_id)
    ON CONFLICT (plan_id,resource_type,resource_id) DO NOTHING;
    UPDATE public.gb_academy_programmes SET plan_id=v_plan.id,updated_at=now()
    WHERE id=p_programme_id RETURNING * INTO v_programme;
  ELSIF v_plan.id IS NOT NULL AND v_plan.status <> 'archived' THEN
    UPDATE public.gb_plans SET status='archived',updated_at=now() WHERE id=v_plan.id;
  END IF;

  RETURN jsonb_build_object(
    'programme',to_jsonb(v_programme),
    'plan',CASE WHEN v_plan.id IS NULL THEN NULL ELSE jsonb_build_object(
      'id',v_plan.id,'plan_code',v_plan.plan_code,'name',v_plan.name,
      'amount_kobo',v_plan.amount_kobo,'duration_days',v_plan.duration_days,'status',v_plan.status
    ) END
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.gb_admin_save_academy_programme_resources(
  p_programme_id text,
  p_resources jsonb
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_item jsonb;
  v_type text;
  v_resource_id text;
  v_subject_id uuid;
  v_count integer := 0;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.gb_academy_programmes WHERE id=p_programme_id) THEN
    RAISE EXCEPTION 'Academy programme not found.' USING ERRCODE='P0002';
  END IF;
  IF jsonb_typeof(coalesce(p_resources,'[]'::jsonb)) <> 'array'
    OR jsonb_array_length(coalesce(p_resources,'[]'::jsonb)) > 800 THEN
    RAISE EXCEPTION 'Programme resource selection is invalid or too large.' USING ERRCODE='22023';
  END IF;

  FOR v_item IN SELECT value FROM jsonb_array_elements(coalesce(p_resources,'[]'::jsonb))
  LOOP
    v_type := coalesce(v_item->>'resourceType','');
    v_resource_id := coalesce(v_item->>'resourceId','');
    v_subject_id := nullif(v_item->>'subjectCourseId','')::uuid;
    IF v_type NOT IN ('assessment','question_pool','question_bank') OR length(v_resource_id)=0 OR length(v_resource_id)>120 THEN
      RAISE EXCEPTION 'Invalid programme resource.' USING ERRCODE='22023';
    END IF;
    IF v_subject_id IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM public.gb_academy_courses c
      WHERE c.id=v_subject_id AND c.portal_programme_id=p_programme_id
    ) THEN
      RAISE EXCEPTION 'A selected subject does not belong to this programme.' USING ERRCODE='22023';
    END IF;
    IF v_type='assessment' AND (
      v_resource_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
      OR NOT EXISTS (SELECT 1 FROM public.quizzes q WHERE q.id=v_resource_id::uuid AND q.status='published')
    ) THEN
      RAISE EXCEPTION 'Only published CBT assessments can be assigned to a programme.' USING ERRCODE='22023';
    ELSIF v_type='question_pool' AND (
      v_resource_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
      OR NOT EXISTS (SELECT 1 FROM public.question_pools q WHERE q.id=v_resource_id::uuid)
    ) THEN
      RAISE EXCEPTION 'A selected Question Pool could not be found.' USING ERRCODE='22023';
    ELSIF v_type='question_bank' AND v_resource_id <> 'all' THEN
      RAISE EXCEPTION 'The Question Bank resource must use the all-bank identifier.' USING ERRCODE='22023';
    END IF;
  END LOOP;

  DELETE FROM public.gb_academy_programme_resources WHERE programme_id=p_programme_id;
  FOR v_item IN SELECT value FROM jsonb_array_elements(coalesce(p_resources,'[]'::jsonb))
  LOOP
    v_type := v_item->>'resourceType';
    v_resource_id := v_item->>'resourceId';
    v_subject_id := nullif(v_item->>'subjectCourseId','')::uuid;
    INSERT INTO public.gb_academy_programme_resources
      (programme_id,subject_course_id,resource_type,resource_id)
    VALUES(p_programme_id,v_subject_id,v_type,v_resource_id);
    v_count := v_count + 1;
  END LOOP;
  RETURN jsonb_build_object('ok',true,'resource_count',v_count);
END;
$function$;

REVOKE ALL ON FUNCTION public.gb_admin_save_academy_programme(text,text,text,text,text,text,text,bigint,integer,text,text,text,jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.gb_admin_save_academy_programme_resources(text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gb_admin_save_academy_programme(text,text,text,text,text,text,text,bigint,integer,text,text,text,jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.gb_admin_save_academy_programme_resources(text,jsonb) TO service_role;

NOTIFY pgrst, 'reload schema';
