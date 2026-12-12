-- Add indexes for foreign-key columns that are used in joins and parent-row
-- updates/deletes. These do not change access policies or application data.
CREATE INDEX IF NOT EXISTS idx_attempt_answers_question_id_fk
  ON public.attempt_answers (question_id);

CREATE INDEX IF NOT EXISTS idx_questions_passage_id_fk
  ON public.questions (passage_id);

CREATE INDEX IF NOT EXISTS idx_pool_question_exposure_question_id_fk
  ON public.pool_question_exposure (question_id);

CREATE INDEX IF NOT EXISTS idx_pool_question_exposure_topic_id_fk
  ON public.pool_question_exposure (topic_id);

CREATE INDEX IF NOT EXISTS idx_pool_practice_answers_question_id_fk
  ON public.pool_practice_answers (question_id);

CREATE INDEX IF NOT EXISTS idx_student_feedback_attempt_id_fk
  ON public.student_feedback (attempt_id);

CREATE INDEX IF NOT EXISTS idx_gb_academy_programmes_plan_id_fk
  ON public.gb_academy_programmes (plan_id);

CREATE INDEX IF NOT EXISTS idx_gb_portal_messages_student_id_fk
  ON public.gb_portal_messages (student_id);

CREATE INDEX IF NOT EXISTS idx_gb_academy_programme_resources_subject_course_id_fk
  ON public.gb_academy_programme_resources (subject_course_id);

CREATE INDEX IF NOT EXISTS idx_brainz_biltz_attempts_participant_id_fk
  ON public.brainz_biltz_attempts (participant_id);

CREATE INDEX IF NOT EXISTS idx_gb_academy_assignments_module_id_fk
  ON public.gb_academy_assignments (module_id);

CREATE INDEX IF NOT EXISTS idx_gb_certificates_course_id_fk
  ON public.gb_certificates (course_id);
