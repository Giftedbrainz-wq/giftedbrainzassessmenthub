-- Widen programme entitlement resource identifiers to text.
-- Programme identifiers are readable slugs (for example "utme-premium"), while
-- existing assessments, courses and pools retain their UUID strings.
-- The prior v65 table has no foreign key on resource_id, so this conversion
-- preserves every existing UUID value without changing resource relationships.

ALTER TABLE public.gb_plan_entitlements
  ALTER COLUMN resource_id TYPE text
  USING resource_id::text;

COMMENT ON COLUMN public.gb_plan_entitlements.resource_id IS
  'Text identifier of the entitled resource. UUID-backed assessments/courses/pools are stored as UUID strings; Academy programme identifiers are text slugs.';

NOTIFY pgrst, 'reload schema';
