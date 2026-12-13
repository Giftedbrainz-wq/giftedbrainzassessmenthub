-- 13 published "Brain Blitz" / "Brainz Biltz" quizzes (10 questions each) were
-- created with duration = 1 (minute) instead of the intended 60. app.js converts
-- quiz.duration to seconds for the exam timer (Number(quiz.duration)*60, floored
-- at 60s), so every attempt on these quizzes got exactly 60 seconds total for
-- 10 questions and was auto-submitted by the timer almost immediately.
-- Evidence this was a data-entry error, not the intended design: a sibling quiz
-- created 5 minutes after one of the broken ones, same title pattern, same
-- question count ("Brain Blitz | CRS", id 67f7f878-167e-4e78-a28e-1526e9d166a9),
-- was correctly created with duration = 60.
-- Impact: 1,156 attempts recorded against these 13 quizzes (946 submitted)
-- before this fix, including at least 2 direct student_feedback complaints
-- describing exactly this ("it submitted by itself", "am not even done").
-- This only corrects the duration value; no rows are added, removed, or
-- otherwise changed, and already-submitted attempts are left as-is.
DO $migration$
DECLARE
  target_ids uuid[] := ARRAY[
    '801da9b5-1a2f-4623-9a42-7d65e2a5a55b',
    '74e25a30-e9a3-4aae-b047-2a6075586e19',
    'eb0bf96f-5cb3-41f1-90cd-045e83e08cde',
    '240ea280-5258-4b0b-a952-63299334fc25',
    'f70e84e7-c378-4326-83b4-9351b0ebc5ec',
    'ec29f884-45a8-45df-92a8-b9fe01978871',
    'de4b9833-c7a0-41a3-a68b-3a31d2642479',
    '4155ec8a-036a-4397-942c-c37a98eec35d',
    '79c873fc-801e-436c-8be0-5e8c00937355',
    'afb19d92-820a-452d-af48-02c18a30f5b8',
    'c6af9478-3d1c-45ff-82c0-894913891f3f',
    '9ca8fe33-1023-49b6-b721-261c6ba6205f',
    'ce8e67d6-4951-48bb-9ac0-5a36cbfed22f'
  ]::uuid[];
  found_count integer;
  wrong_duration_count integer;
BEGIN
  SELECT count(*) INTO found_count FROM public.quizzes WHERE id = ANY (target_ids);
  IF found_count <> cardinality(target_ids) THEN
    RAISE EXCEPTION
      'Expected % quizzes, found %; no rows were changed.',
      cardinality(target_ids), found_count;
  END IF;

  SELECT count(*) INTO wrong_duration_count
  FROM public.quizzes WHERE id = ANY (target_ids) AND duration = 1;
  IF wrong_duration_count <> cardinality(target_ids) THEN
    RAISE EXCEPTION
      'Expected all % quizzes to still have duration = 1, found % matching; no rows were changed (someone may have already fixed some of these).',
      cardinality(target_ids), wrong_duration_count;
  END IF;

  UPDATE public.quizzes
  SET duration = 60, updated_at = now()
  WHERE id = ANY (target_ids);
END
$migration$;
