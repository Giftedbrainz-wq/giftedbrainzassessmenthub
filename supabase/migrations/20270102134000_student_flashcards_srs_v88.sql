-- Personal student flashcards with a simple spaced-review schedule (v88).
-- This table stores learner-owned revision cards separately from administrator-
-- authored Academy flashcard sets. It is service-role-only; browser access is
-- mediated by authenticated student-session API routes.

CREATE TABLE IF NOT EXISTS public.gb_student_flashcards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.gb_students(id) ON DELETE CASCADE,
  subject text NOT NULL DEFAULT 'General'
    CHECK (char_length(subject) BETWEEN 1 AND 80),
  topic text NOT NULL DEFAULT ''
    CHECK (char_length(topic) <= 120),
  front text NOT NULL
    CHECK (char_length(btrim(front)) BETWEEN 1 AND 1500),
  back text NOT NULL
    CHECK (char_length(btrim(back)) BETWEEN 1 AND 1500),
  source text NOT NULL DEFAULT 'personal'
    CHECK (source IN ('personal', 'mistake_book', 'academy')),
  repetitions integer NOT NULL DEFAULT 0
    CHECK (repetitions BETWEEN 0 AND 10000),
  interval_days integer NOT NULL DEFAULT 0
    CHECK (interval_days BETWEEN 0 AND 365),
  ease_factor numeric(4,2) NOT NULL DEFAULT 2.50
    CHECK (ease_factor BETWEEN 1.30 AND 3.50),
  last_reviewed_at timestamptz,
  next_review_at timestamptz NOT NULL DEFAULT now(),
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS gb_student_flashcards_due_idx
  ON public.gb_student_flashcards (student_id, next_review_at, created_at)
  WHERE archived_at IS NULL;

CREATE INDEX IF NOT EXISTS gb_student_flashcards_active_subject_idx
  ON public.gb_student_flashcards (student_id, subject, topic)
  WHERE archived_at IS NULL;

ALTER TABLE public.gb_student_flashcards ENABLE ROW LEVEL SECURITY;

-- Never expose this table directly through the Supabase Data API.
-- All reads and writes pass through student-session checked Edge API routes.
REVOKE ALL ON TABLE public.gb_student_flashcards FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.gb_student_flashcards TO service_role;
