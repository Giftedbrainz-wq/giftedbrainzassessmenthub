-- Add auditable last-access metadata to student-specific Academy resource progress.
-- Existing completion records and relationships are preserved; this migration is additive.
ALTER TABLE public.gb_academy_lesson_progress
  ADD COLUMN IF NOT EXISTS last_accessed_at timestamptz,
  ADD COLUMN IF NOT EXISTS last_access_type text;

DO $academy_progress$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.gb_academy_lesson_progress'::regclass
      AND conname = 'gb_academy_lesson_progress_last_access_type_check'
  ) THEN
    ALTER TABLE public.gb_academy_lesson_progress
      ADD CONSTRAINT gb_academy_lesson_progress_last_access_type_check
      CHECK (
        last_access_type IS NULL OR
        last_access_type IN (
          'article_opened',
          'video_opened',
          'document_opened',
          'live_opened',
          'assessment_submitted',
          'flashcards_reviewed'
        )
      );
  END IF;
END;
$academy_progress$;

COMMENT ON COLUMN public.gb_academy_lesson_progress.last_accessed_at IS
  'Server timestamp of the latest verified Academy lesson/resource access action.';
COMMENT ON COLUMN public.gb_academy_lesson_progress.last_access_type IS
  'Latest verified access event. live_opened records a link click only and is not attendance; flashcards_reviewed records completion of the learner-facing card review.';
