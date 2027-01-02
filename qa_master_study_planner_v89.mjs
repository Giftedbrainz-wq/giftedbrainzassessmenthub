import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const api = read('./edge-functions/api/index.js');
const workspace = read('./student-workspace-v59.js');
const studentCss = read('./student-workspace-v59.css');
const adminApp = read('./app.js');
const adminCss = read('./academy-learning-resources-v81.css');
const migration = read('./supabase/migrations/20270102150000_student_study_planner_v89.sql');

for (const action of [
  'student-study-plan','student-study-plan-save','student-study-plan-generate',
  'student-study-plan-item-update','student-study-session-start','student-study-session-stop'
]) {
  assert.ok(api.includes("'" + action + "'"), 'Missing planner API action: ' + action);
}
assert.match(api, /student-study-session-stop/);
assert.match(api, /studentSessionForRequest\(context, request\)/);
assert.match(api, /student_id:student\.id/);
assert.match(api, /on_conflict=student_id/);
assert.match(api, /preferred_study_days/);
assert.match(api, /timeZone:timezone/);
assert.match(api, /review_status=eq\.approved/);
assert.match(api, /needsConfirmation:true/);
assert.match(api, /status=eq\.planned&scheduled_date=gte\./);
assert.match(api, /on_conflict=plan_id,scheduled_date,scheduled_start_time,syllabus_topic_id/);
assert.match(api, /duration_seconds:elapsed/);
assert.match(api, /scheduled_start_time/);
assert.match(api, /preferredStartMinutes\+slot\*duration/);
assert.match(api, /extend past midnight/);
assert.match(api, /gb_student_study_sessions_one_active_per_student_idx/);
assert.match(api, /A study timer is already running/);
assert.match(api, /Your subject selection includes a subject that is not approved/);

assert.match(api, /admin-study-syllabus-import/);
assert.match(api, /admin-study-syllabus-review/);
assert.match(api, /if \(action\.startsWith\('admin-study-syllabus'\)\)\s*\{\s*if \(!\(await isAdmin\(context, request\)\)\)/);
assert.match(api, /resolution=ignore-duplicates,return=representation/);
assert.match(api, /Every topic in this import already exists/);
assert.match(api, /review_status:'pending'/);
assert.match(api, /approved_by:reviewStatus==='approved'/);

assert.match(workspace, /function studentAccountStudyPlannerPanel/);
assert.match(workspace, /function loadStudentStudyPlan/);
assert.match(workspace, /function studentStudyPlanGenerate/);
assert.match(workspace, /function studentStudyPlanReschedule/);
assert.match(workspace, /function studentStudyPlanStartTimer/);
assert.match(workspace, /function studentStudyPlanStopTimer/);
assert.match(workspace, /studentAccountStudyPlannerPanel\(\)/);
assert.match(workspace, /window\.loadStudentStudyPlan=loadStudentStudyPlan/);
assert.match(workspace, /window\.studentStudyPlanGenerate=studentStudyPlanGenerate/);
assert.match(workspace, /window\.studentStudyPlanStopTimer=studentStudyPlanStopTimer/);
assert.match(workspace, /loadStudentStudyPlan\(false\)/);
assert.match(workspace, /data-study-plan-day/);
assert.match(workspace, /data-study-plan-subject/);
assert.match(workspace, /Replace future planned tasks/);
assert.match(workspace, /data-study-plan-timer/);
assert.match(workspace, /item\.scheduled_start_time/);

assert.match(adminApp, /academyOpenSyllabusManager/);
assert.match(adminApp, /academySyllabusManagerHtml/);
assert.match(adminApp, /academyImportSyllabusTopics/);
assert.match(adminApp, /academyReviewSyllabusTopics/);
assert.match(adminApp, /Only approved topics are available for learner study planners/);
assert.match(studentCss, /\.gb-study-planner-panel/);
assert.match(studentCss, /\.gb-study-task-card/);
assert.match(studentCss, /@media\(max-width:680px\)/);
assert.match(adminCss, /\.gb-syllabus-import-card/);
assert.match(adminCss, /\.gb-syllabus-topic-row/);

assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.gb_exam_syllabus_topics/);
assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.gb_student_study_plans/);
assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.gb_student_study_plan_items/);
assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.gb_student_study_sessions/);
assert.match(migration, /UNIQUE \(student_id\)/);
assert.match(migration, /Africa\/Lagos/);
assert.match(migration, /preferred_study_days <@ ARRAY\[1,2,3,4,5,6,7\]/);
assert.match(migration, /CHECK \(status IN \('planned', 'in_progress', 'completed', 'skipped'\)\)/);
assert.match(migration, /CREATE UNIQUE INDEX IF NOT EXISTS gb_student_study_sessions_one_active_per_student_idx/);
assert.match(migration, /ENABLE ROW LEVEL SECURITY/);
assert.match(migration, /REVOKE ALL ON TABLE public\.gb_student_study_plans FROM anon, authenticated/);
assert.match(migration, /GRANT ALL ON TABLE public\.gb_student_study_sessions TO service_role/);
assert.doesNotMatch(migration, /DROP TABLE|TRUNCATE|DELETE FROM/i);

console.log('PASS: administrator-reviewed syllabus imports and learner-owned study plans, timetable tasks, rescheduling and server-recorded study timers are present with protected APIs, RLS migrations and responsive Preparation Centre UI.');
