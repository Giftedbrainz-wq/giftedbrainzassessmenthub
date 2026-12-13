
CREATE INDEX IF NOT EXISTS attempts_student_results_history_idx
ON public.attempts (student_id, submitted_at DESC, id DESC)
WHERE student_id IS NOT NULL AND status = 'submitted';
