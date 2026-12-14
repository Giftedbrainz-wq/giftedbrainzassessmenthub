-- Academy programme visibility, optional pricing and optional password access.
-- Public/private controls catalogue visibility; a non-zero price independently
-- activates the programme subscription entitlement.

ALTER TABLE public.gb_academy_programmes
  DROP CONSTRAINT IF EXISTS gb_academy_programmes_private_price_check;

ALTER TABLE public.gb_academy_programmes
  ADD COLUMN IF NOT EXISTS access_password_salt text,
  ADD COLUMN IF NOT EXISTS access_password_hash text,
  ADD COLUMN IF NOT EXISTS access_password_enabled boolean NOT NULL DEFAULT false;

UPDATE public.gb_academy_programmes
SET access_password_enabled = (
  access_password_salt IS NOT NULL AND access_password_hash IS NOT NULL
)
WHERE access_password_enabled IS DISTINCT FROM (
  access_password_salt IS NOT NULL AND access_password_hash IS NOT NULL
);

CREATE TABLE IF NOT EXISTS public.gb_academy_programme_access (
  programme_id text NOT NULL
    REFERENCES public.gb_academy_programmes(id) ON DELETE CASCADE,
  student_id uuid NOT NULL
    REFERENCES public.gb_students(id) ON DELETE CASCADE,
  access_method text NOT NULL DEFAULT 'shared_link'
    CHECK (access_method IN ('shared_link','password','administrator')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (programme_id, student_id)
);

CREATE INDEX IF NOT EXISTS gb_academy_programme_access_student_idx
  ON public.gb_academy_programme_access(student_id, programme_id);

ALTER TABLE public.gb_academy_programme_access ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.gb_academy_programme_access FROM anon, authenticated;
GRANT ALL ON TABLE public.gb_academy_programme_access TO service_role;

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
  IF coalesce(p_price_kobo,0) < 0 OR coalesce(p_subscription_days,0) < 0
    OR coalesce(p_subscription_days,0) > 3650 THEN
    RAISE EXCEPTION 'Invalid programme price or duration.' USING ERRCODE='22023';
  END IF;
  IF coalesce(p_price_kobo,0) > 0 AND coalesce(p_subscription_days,0) < 1 THEN
    RAISE EXCEPTION 'Enter a subscription duration of at least one day when a programme has a price.' USING ERRCODE='22023';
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

  IF coalesce(p_price_kobo,0) > 0 THEN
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
  ELSE
    IF v_plan.id IS NOT NULL THEN
      SELECT EXISTS (
        SELECT 1 FROM public.gb_subscriptions s WHERE s.plan_id=v_plan.id
        UNION ALL
        SELECT 1 FROM public.gb_payments pay
        JOIN public.gb_subscriptions s ON s.id=pay.subscription_id
        WHERE s.plan_id=v_plan.id
      ) INTO v_has_records;
      IF v_has_records THEN
        RAISE EXCEPTION 'This programme has existing payment or subscription records. Its price cannot be removed because doing so would change existing student access records.' USING ERRCODE='23514';
      END IF;
      DELETE FROM public.gb_plan_entitlements
      WHERE plan_id=v_plan.id AND resource_type='programme' AND resource_id=p_programme_id;
      UPDATE public.gb_plans SET status='archived',updated_at=now()
      WHERE id=v_plan.id;
    END IF;
    UPDATE public.gb_academy_programmes SET plan_id=NULL,updated_at=now()
    WHERE id=p_programme_id RETURNING * INTO v_programme;
  END IF;

  RETURN jsonb_build_object(
    'programme',to_jsonb(v_programme) - 'access_password_salt' - 'access_password_hash',
    'plan',CASE WHEN v_plan.id IS NULL OR coalesce(p_price_kobo,0)=0 THEN NULL ELSE jsonb_build_object(
      'id',v_plan.id,'plan_code',v_plan.plan_code,'name',v_plan.name,
      'amount_kobo',v_plan.amount_kobo,'duration_days',v_plan.duration_days,'status',v_plan.status
    ) END
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.gb_admin_save_academy_programme(
  text,text,text,text,text,text,text,bigint,integer,text,text,text,jsonb
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gb_admin_save_academy_programme(
  text,text,text,text,text,text,text,bigint,integer,text,text,text,jsonb
) TO service_role;

NOTIFY pgrst, 'reload schema';
