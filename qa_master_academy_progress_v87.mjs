import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const api = read('./edge-functions/api/index.js');
const app = read('./app.js');
const student = read('./student-workspace-v59.js');
const migration = read('./supabase/migrations/20270102101000_academy_resource_access_tracking_v87.sql');

const routeStart = api.indexOf("if (action === 'student-academy' && request.method === 'GET')");
const routeEnd = api.indexOf("if (action === 'student-academy-enrol'", routeStart);
assert.ok(routeStart >= 0 && routeEnd > routeStart, 'Student Academy route must exist.');
const academy = api.slice(routeStart, routeEnd);
assert.match(academy, /select=lesson_id,status,last_position_seconds,completed_at,updated_at,last_accessed_at,last_access_type/);
assert.match(academy, /student_id=eq\.\$\{enc\(student\.id\)\}/);
assert.match(academy, /is_student_completed:isStudentCompleted/);
assert.match(academy, /student_progress_state/);
assert.match(academy, /index>currentTopicIndex&&!module\.is_student_completed/,
  'Up Next must skip topics that the student has already completed.');
assert.match(academy, /currentTopic,upNextTopic/);
assert.match(academy, /student_completed_resources/);
assert.match(academy, /attempts.*status=eq\.submitted/s);
assert.match(academy, /daily_challenge_submissions/);
assert.match(academy, /if\(lesson\.lesson_type==='live'\)continue/);
assert.match(academy, /hasIndependentResource/);
assert.doesNotMatch(academy, /completedTopics=modules\.filter\(m=>m\.is_completed===true\)/,
  'Student completion must not come from the administrator-only module flag.');

const accessStart = api.indexOf("if (action === 'student-lesson-complete' && request.method === 'POST')");
const accessEnd = api.indexOf("if (action === 'student-assignment-submit'", accessStart);
assert.ok(accessStart >= 0 && accessEnd > accessStart, 'Protected Academy access endpoint must exist.');
const access = api.slice(accessStart, accessEnd);
for (const event of ['article_opened','video_opened','document_opened','live_opened','assessment_submitted','flashcards_reviewed']) {
  assert.ok(access.includes(event), 'Missing access event: ' + event);
}
assert.match(access, /status=eq\.submitted/);
assert.match(access, /accessOnly:isLiveAccess&&!wasCompleted/);
assert.match(access, /message:isLiveAccess\?'Live-class link access recorded\. This is not attendance\.'/);
assert.match(access, /on_conflict=lesson_id,student_id/);
assert.match(access, /last_accessed_at:now,last_access_type:eventType/);

assert.match(student, /studentTrackAcademyLessonAccess\(resourceId,'article_opened'\)/);
assert.match(student, /studentLaunchAcademyLessonLink/);
assert.match(student, /live_opened/);
assert.match(student, /Current Studying/);
assert.match(student, /Up Next/);
assert.match(student, /gb-academy-programme-dashboard/);
assert.match(student, /programmeAssessmentComplete/);
assert.match(student, /programmeTopicComplete/);
assert.match(student, /studentAccountContinueLearning/);
assert.match(student, /window\.studentAccountContinueLearning=studentAccountContinueLearning/);
assert.match(student, /gb-student-programme-continue/);
assert.doesNotMatch(student, /Mark as complete/);
assert.match(app, /studentTrackAcademyLessonAccess/);
assert.match(app, /window\.open\(safe,'_blank'\)/);
assert.match(app, /attempt-ai-review/);

assert.match(migration, /ADD COLUMN IF NOT EXISTS last_accessed_at timestamptz/);
assert.match(migration, /ADD COLUMN IF NOT EXISTS last_access_type text/);
assert.match(migration, /\$academy_progress\$/);
assert.doesNotMatch(migration, /DELETE FROM|DROP TABLE|TRUNCATE/i,
  'Progress migration must be additive and non-destructive.');

console.log('PASS: student-specific Academy progress, access-based completion, CBT submission proof, live-link semantics, and additive migration.');
