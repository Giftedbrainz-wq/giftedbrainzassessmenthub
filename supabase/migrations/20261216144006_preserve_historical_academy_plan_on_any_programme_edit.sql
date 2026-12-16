-- Preserve the database-authoritative paid plan whenever an Academy programme has historical student access.
-- Stale or conflicting edit-form price/period values must not prevent content edits
-- or modify the existing amount and duration.
CREATE OR REPLACE FUNCTION public.gb_admin_save_academy_programme(p_programme_id text, p_name text, p_description text, p_details text, p_image_url text, p_status text, p_access_mode text, p_price_kobo bigint, p_subscription_days integer, p_duration_label text, p_cta_label text, p_cta_url text, p_outline jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_programme public.gb_academy_programmes%rowtype;
  v_plan public.gb_plans%rowtype;
  v_plan_code text;
  v_has_records boolean := false;
  v_effective_price_kobo bigint := coalesce(p_price_kobo, 0);
  v_effective_subscription_days integer := coalesce(p_subscription_days, 0);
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
  IF coalesce(p_status,'') NOT IN ('draft','published','archived')
    OR coalesce(p_access_mode,'') NOT IN ('public','private') THEN
    RAISE EXCEPTION 'Choose a valid programme status and access mode.' USING ERRCODE='22023';
  END IF;
  IF coalesce(p_price_kobo,0) < 0 OR coalesce(p_subscription_days,0) < 0
    OR coalesce(p_subscription_days,0) > 3650 THEN
    RAISE EXCEPTION 'Invalid programme price or duration.' USING ERRCODE='22023';
  END IF;
  IF coalesce(jsonb_typeof(p_outline),'array') <> 'array' THEN
    RAISE EXCEPTION 'Programme outline must be a list.' USING ERRCODE='22023';
  END IF;

  SELECT * INTO v_programme
  FROM public.gb_academy_programmes
  WHERE id = p_programme_id
  FOR UPDATE;

  v_plan_code := 'GB-ACADEMY-' || upper(substr(md5(p_programme_id),1,16));

  IF v_programme.plan_id IS NOT NULL THEN
    SELECT * INTO v_plan
    FROM public.gb_plans
    WHERE id = v_programme.plan_id
    FOR UPDATE;
  END IF;

  IF v_plan.id IS NULL THEN
    SELECT * INTO v_plan
    FROM public.gb_plans
    WHERE plan_code = v_plan_code
    FOR UPDATE;
  END IF;

  IF v_plan.id IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM public.gb_subscriptions s WHERE s.plan_id = v_plan.id
      UNION ALL
      SELECT 1
      FROM public.gb_payments pay
      JOIN public.gb_subscriptions s ON s.id = pay.subscription_id
      WHERE s.plan_id = v_plan.id
    ) INTO v_has_records;
  END IF;

  -- The database is authoritative for a programme with historical student access.
  -- A stale, omitted, or conflicting price/period from an edit form must never
  -- detach the paid plan or block an otherwise valid content update.
  IF v_has_records THEN
    v_effective_price_kobo := coalesce(v_plan.amount_kobo, 0);
    v_effective_subscription_days := coalesce(v_plan.duration_days, 0);
  END IF;

  IF v_effective_price_kobo > 0 AND v_effective_subscription_days < 1 THEN
    RAISE EXCEPTION 'Enter a subscription duration of at least one day when a programme has a price.' USING ERRCODE='22023';
  END IF;

  INSERT INTO public.gb_academy_programmes
    (id,name,description,details,image_url,status,access_mode,price_kobo,currency,
     subscription_days,duration_label,cta_label,cta_url,outline,created_at,updated_at)
  VALUES
    (p_programme_id,trim(p_name),coalesce(p_description,''),coalesce(p_details,''),
     coalesce(p_image_url,''),p_status,p_access_mode,v_effective_price_kobo,'NGN',
     v_effective_subscription_days,coalesce(p_duration_label,''),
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

  IF v_plan.id IS NOT NULL AND v_has_records THEN
    -- Keep amount_kobo and duration_days unchanged; update only safe plan metadata.
    UPDATE public.gb_plans SET
      name=left(trim(p_name) || ' access',120),
      description=left(coalesce(p_description,''),1200),
      currency='NGN',
      status=CASE WHEN p_status='published' THEN 'published'
                  WHEN p_status='archived' THEN 'archived' ELSE 'draft' END,
      updated_at=now()
    WHERE id=v_plan.id
    RETURNING * INTO v_plan;

    INSERT INTO public.gb_plan_entitlements(plan_id,resource_type,resource_id)
    VALUES(v_plan.id,'programme',p_programme_id)
    ON CONFLICT (plan_id,resource_type,resource_id) DO NOTHING;

    UPDATE public.gb_academy_programmes SET plan_id=v_plan.id,updated_at=now()
    WHERE id=p_programme_id
    RETURNING * INTO v_programme;

  ELSIF v_effective_price_kobo > 0 THEN
    IF v_plan.id IS NOT NULL THEN
      UPDATE public.gb_plans SET
        name=left(trim(p_name) || ' access',120),
        description=left(coalesce(p_description,''),1200),
        amount_kobo=v_effective_price_kobo,
        currency='NGN',
        duration_days=v_effective_subscription_days,
        status=CASE WHEN p_status='published' THEN 'published'
                    WHEN p_status='archived' THEN 'archived' ELSE 'draft' END,
        updated_at=now()
      WHERE id=v_plan.id
      RETURNING * INTO v_plan;
    ELSE
      INSERT INTO public.gb_plans
        (plan_code,name,description,amount_kobo,currency,duration_days,status,created_at,updated_at)
      VALUES
        (v_plan_code,left(trim(p_name) || ' access',120),left(coalesce(p_description,''),1200),
         v_effective_price_kobo,'NGN',v_effective_subscription_days,
         CASE WHEN p_status='published' THEN 'published'
              WHEN p_status='archived' THEN 'archived' ELSE 'draft' END,
         now(),now())
      RETURNING * INTO v_plan;
    END IF;

    INSERT INTO public.gb_plan_entitlements(plan_id,resource_type,resource_id)
    VALUES(v_plan.id,'programme',p_programme_id)
    ON CONFLICT (plan_id,resource_type,resource_id) DO NOTHING;

    UPDATE public.gb_academy_programmes SET plan_id=v_plan.id,updated_at=now()
    WHERE id=p_programme_id
    RETURNING * INTO v_programme;

  ELSE
    IF v_plan.id IS NOT NULL THEN
      DELETE FROM public.gb_plan_entitlements
      WHERE plan_id=v_plan.id AND resource_type='programme' AND resource_id=p_programme_id;

      UPDATE public.gb_plans SET status='archived',updated_at=now()
      WHERE id=v_plan.id;
    END IF;

    UPDATE public.gb_academy_programmes SET plan_id=NULL,updated_at=now()
    WHERE id=p_programme_id
    RETURNING * INTO v_programme;
  END IF;

  RETURN jsonb_build_object(
    'programme',to_jsonb(v_programme) - 'access_password_salt' - 'access_password_hash',
    'plan',CASE WHEN v_plan.id IS NULL THEN NULL ELSE jsonb_build_object(
      'id',v_plan.id,'plan_code',v_plan.plan_code,'name',v_plan.name,
      'amount_kobo',v_plan.amount_kobo,'duration_days',v_plan.duration_days,'status',v_plan.status,
      'price_locked',v_has_records
    ) END
  );
END;
$function$


NOTIFY pgrst, 'reload schema';
