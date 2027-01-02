-- Student study planning, timer history, and admin-reviewed exam syllabi.
-- All writes go through the server API; browser roles have no direct table access.

CREATE TABLE IF NOT EXISTS public.gb_exam_syllabus_import_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_type text NOT NULL,
  source_name text NOT NULL,
  source_reference text NOT NULL DEFAULT '',
  source_format text NOT NULL DEFAULT 'manual',
  row_count integer NOT NULL DEFAULT 0 CHECK (row_count >= 0 AND row_count <= 10000),
  review_status text NOT NULL DEFAULT 'pending'
    CHECK (review_status IN ('pending', 'approved', 'partial', 'rejected')),
  created_by text NOT NULL DEFAULT 'administrator',
  reviewed_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.gb_exam_syllabus_topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  import_batch_id uuid REFERENCES public.gb_exam_syllabus_import_batches(id) ON DELETE SET NULL,
  exam_type text NOT NULL,
  subject text NOT NULL,
  topic text NOT NULL,
  subtopic text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  source_label text NOT NULL DEFAULT '',
  review_status text NOT NULL DEFAULT 'pending'
    CHECK (review_status IN ('pending', 'approved', 'rejected', 'archived')),
  sort_order integer NOT NULL DEFAULT 0,
  created_by text NOT NULL DEFAULT 'administrator',
  approved_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  approved_at timestamptz,
  UNIQUE (exam_type, subject, topic, subtopic)
);

CREATE INDEX IF NOT EXISTS gb_exam_syllabus_topics_approved_idx
  ON public.gb_exam_syllabus_topics (exam_type, subject, sort_order, topic)
  WHERE review_status = 'approved';
CREATE INDEX IF NOT EXISTS gb_exam_syllabus_topics_batch_idx
  ON public.gb_exam_syllabus_topics (import_batch_id, review_status);

CREATE TABLE IF NOT EXISTS public.gb_student_study_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL UNIQUE REFERENCES public.gb_students(id) ON DELETE CASCADE,
  exam_type text NOT NULL,
  target_date date NOT NULL,
  minutes_per_day smallint NOT NULL DEFAULT 60
    CHECK (minutes_per_day >= 15 AND minutes_per_day <= 360),
  preferred_study_days smallint[] NOT NULL DEFAULT ARRAY[1,2,3,4,5,6]::smallint[],
  preferred_start_time time NOT NULL DEFAULT '18:00',
  timezone text NOT NULL DEFAULT 'Africa/Lagos',
  selected_subjects text[] NOT NULL DEFAULT ARRAY[]::text[],
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'paused', 'completed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (cardinality(preferred_study_days) BETWEEN 1 AND 7),
  CHECK (preferred_study_days <@ ARRAY[1,2,3,4,5,6,7]::smallint[])
);

CREATE INDEX IF NOT EXISTS gb_student_study_plans_status_idx
  ON public.gb_student_study_plans (status, target_date);

CREATE TABLE IF NOT EXISTS public.gb_student_study_plan_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid NOT NULL REFERENCES public.gb_student_study_plans(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.gb_students(id) ON DELETE CASCADE,
  syllabus_topic_id uuid REFERENCES public.gb_exam_syllabus_topics(id) ON DELETE SET NULL,
  exam_type text NOT NULL,
  subject text NOT NULL,
  topic text NOT NULL,
  subtopic text NOT NULL DEFAULT '',
  scheduled_date date NOT NULL,
  scheduled_start_time time NOT NULL DEFAULT '18:00',
  planned_minutes smallint NOT NULL DEFAULT 30
    CHECK (planned_minutes >= 5 AND planned_minutes <= 240),
  status text NOT NULL DEFAULT 'planned'
    CHECK (status IN ('planned', 'in_progress', 'completed', 'skipped')),
  started_at timestamptz,
  completed_at timestamptz,
  rescheduled_from date,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (plan_id, scheduled_date, scheduled_start_time, syllabus_topic_id)
);

CREATE INDEX IF NOT EXISTS gb_student_study_plan_items_student_date_idx
  ON public.gb_student_study_plan_items (student_id, scheduled_date, status);
CREATE INDEX IF NOT EXISTS gb_student_study_plan_items_plan_date_idx
  ON public.gb_student_study_plan_items (plan_id, scheduled_date, status);

CREATE TABLE IF NOT EXISTS public.gb_student_study_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.gb_students(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES public.gb_student_study_plans(id) ON DELETE CASCADE,
  plan_item_id uuid REFERENCES public.gb_student_study_plan_items(id) ON DELETE SET NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  duration_seconds integer,
  source text NOT NULL DEFAULT 'planner_timer'
    CHECK (source IN ('planner_timer', 'manual_adjustment')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ended_at IS NULL OR ended_at >= started_at),
  CHECK (duration_seconds IS NULL OR (duration_seconds >= 0 AND duration_seconds <= 43200))
);

CREATE INDEX IF NOT EXISTS gb_student_study_sessions_student_started_idx
  ON public.gb_student_study_sessions (student_id, started_at DESC);
CREATE INDEX IF NOT EXISTS gb_student_study_sessions_plan_item_idx
  ON public.gb_student_study_sessions (plan_item_id, started_at DESC)
  WHERE plan_item_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS gb_student_study_sessions_one_active_per_student_idx
  ON public.gb_student_study_sessions (student_id)
  WHERE ended_at IS NULL;

ALTER TABLE public.gb_exam_syllabus_import_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gb_exam_syllabus_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gb_student_study_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gb_student_study_plan_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gb_student_study_sessions ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.gb_exam_syllabus_import_batches FROM anon, authenticated;
REVOKE ALL ON TABLE public.gb_exam_syllabus_topics FROM anon, authenticated;
REVOKE ALL ON TABLE public.gb_student_study_plans FROM anon, authenticated;
REVOKE ALL ON TABLE public.gb_student_study_plan_items FROM anon, authenticated;
REVOKE ALL ON TABLE public.gb_student_study_sessions FROM anon, authenticated;

GRANT ALL ON TABLE public.gb_exam_syllabus_import_batches TO service_role;
GRANT ALL ON TABLE public.gb_exam_syllabus_topics TO service_role;
GRANT ALL ON TABLE public.gb_student_study_plans TO service_role;
GRANT ALL ON TABLE public.gb_student_study_plan_items TO service_role;
GRANT ALL ON TABLE public.gb_student_study_sessions TO service_role;

COMMENT ON TABLE public.gb_exam_syllabus_topics IS
  'Exam syllabus topic catalogue. Learners can plan only topics marked approved by an administrator.';
COMMENT ON TABLE public.gb_student_study_plans IS
  'One active personalised study plan per learner, using a target exam date and Africa/Lagos by default.';
COMMENT ON TABLE public.gb_student_study_plan_items IS
  'Learner-owned scheduled syllabus tasks with explicit planned, in-progress, completed and skipped states.';
COMMENT ON TABLE public.gb_student_study_sessions IS
  'Server-timed learner study sessions. A partial unique index prevents concurrent active timers for one learner.';
