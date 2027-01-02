-- Secure Cloudinary-backed Academy document metadata (v90).
-- Existing external HTTPS resources are preserved and explicitly labelled external.

ALTER TABLE public.gb_academy_lessons
  ADD COLUMN IF NOT EXISTS resource_storage_provider text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS resource_asset_id text,
  ADD COLUMN IF NOT EXISTS resource_public_id text,
  ADD COLUMN IF NOT EXISTS resource_cloudinary_resource_type text,
  ADD COLUMN IF NOT EXISTS resource_delivery_type text,
  ADD COLUMN IF NOT EXISTS resource_format text,
  ADD COLUMN IF NOT EXISTS resource_mime_type text,
  ADD COLUMN IF NOT EXISTS resource_file_name text,
  ADD COLUMN IF NOT EXISTS resource_file_size bigint;

ALTER TABLE public.gb_academy_lessons
  DROP CONSTRAINT IF EXISTS gb_academy_lessons_resource_storage_provider_check;

ALTER TABLE public.gb_academy_lessons
  ADD CONSTRAINT gb_academy_lessons_resource_storage_provider_check
  CHECK (resource_storage_provider IN ('', 'external', 'cloudinary'));

ALTER TABLE public.gb_academy_lessons
  DROP CONSTRAINT IF EXISTS gb_academy_lessons_cloudinary_resource_check;

ALTER TABLE public.gb_academy_lessons
  ADD CONSTRAINT gb_academy_lessons_cloudinary_resource_check
  CHECK (
    resource_storage_provider <> 'cloudinary'
    OR (
      lesson_type = 'resource'
      AND coalesce(length(trim(resource_asset_id)),0) > 0
      AND coalesce(length(trim(resource_public_id)),0) > 0
      AND resource_cloudinary_resource_type = 'raw'
      AND resource_delivery_type = 'authenticated'
      AND coalesce(length(trim(resource_file_name)),0) > 0
      AND resource_file_size BETWEEN 1 AND 15728640
      AND coalesce(length(trim(resource_mime_type)),0) > 0
      AND coalesce(length(trim(resource_format)),0) > 0
      AND coalesce(resource_url,'') = ''
    )
  );

UPDATE public.gb_academy_lessons
SET resource_storage_provider='external'
WHERE lesson_type='resource'
  AND coalesce(resource_url,'') <> ''
  AND coalesce(resource_storage_provider,'') = '';

CREATE INDEX IF NOT EXISTS gb_academy_lessons_resource_asset_id_idx
  ON public.gb_academy_lessons (resource_asset_id)
  WHERE resource_asset_id IS NOT NULL;

NOTIFY pgrst, 'reload schema';
