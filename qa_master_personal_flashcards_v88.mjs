import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const api = read('./edge-functions/api/index.js');
const workspace = read('./student-workspace-v59.js');
const migration = read('./supabase/migrations/20270102134000_student_flashcards_srs_v88.sql');
const css = read('./master-dark-system-v67.css');

assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.gb_student_flashcards/);
assert.match(migration, /student_id uuid NOT NULL REFERENCES public\.gb_students\(id\) ON DELETE CASCADE/);
assert.match(migration, /front text NOT NULL[\s\S]*char_length\(btrim\(front\)\) BETWEEN 1 AND 1500/);
assert.match(migration, /back text NOT NULL[\s\S]*char_length\(btrim\(back\)\) BETWEEN 1 AND 1500/);
assert.match(migration, /interval_days BETWEEN 0 AND 365/);
assert.match(migration, /ease_factor BETWEEN 1\.30 AND 3\.50/);
assert.match(migration, /ALTER TABLE public\.gb_student_flashcards ENABLE ROW LEVEL SECURITY/);
assert.match(migration, /REVOKE ALL ON TABLE public\.gb_student_flashcards FROM PUBLIC, anon, authenticated/);
assert.match(migration, /GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public\.gb_student_flashcards TO service_role/);
assert.doesNotMatch(migration, /CREATE POLICY/i, 'No direct browser/Data API policy should expose this personal table.');

const actionList = api.slice(api.indexOf('const learnerOnlyActions'), api.indexOf('if (learnerOnlyActions.has(action))'));
for (const action of ['student-flashcards','student-flashcard-save','student-flashcard-review','student-flashcard-archive']) {
  assert.ok(actionList.includes("'" + action + "'"), 'Missing learner-only action gate: ' + action);
}
for (const action of ['student-flashcards','student-flashcard-save','student-flashcard-review','student-flashcard-archive']) {
  assert.ok(api.includes("action === '" + action + "'"), 'Missing API route: ' + action);
}
const routeStart = api.indexOf("if (action === 'student-flashcards' && request.method === 'GET')");
const routeEnd = api.indexOf('// Administrator-only student, cohort and assessment access management.', routeStart);
const routes = api.slice(routeStart, routeEnd);
assert.match(routes, /studentSessionForRequest\(context, request\)/);
assert.match(routes, /student_id=eq\.\$\{enc\(student\.id\)\}/);
assert.match(routes, /student_id: student\.id/);
assert.match(routes, /limit=501/);
assert.match(routes, /repetitions === 0 \? 1/);
assert.match(routes, /repetitions === 0 \? 3/);
assert.match(routes, /intervalDays = Math\.min\(365, intervalDays\)/);
assert.match(routes, /rating === 'again'/);
assert.match(routes, /rating === 'hard'/);
assert.match(routes, /rating === 'good'/);
assert.match(routes, /PATCH/);
assert.match(routes, /archived_at/);

assert.match(workspace, /api\('student-flashcards'\)/);
assert.match(workspace, /api\('student-flashcard-save'/);
assert.match(workspace, /api\('student-flashcard-review'/);
assert.match(workspace, /api\('student-flashcard-archive'/);
assert.match(workspace, /function studentAccountPersonalFlashcardsPanel\(/);
assert.match(workspace, /function studentPersonalFlashcardReview\(/);
assert.match(workspace, /Create a personal flashcard/);
assert.match(workspace, /Up to 500 active cards per student/);
assert.match(workspace, /private to your account/);
assert.match(css, /\.gb-personal-flashcard-grid/);
assert.match(css, /\.gb-personal-flashcard-ratings/);
assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.gb-personal-flashcard-grid/);

console.log('PASS: private student flashcards support owned CRUD, archive and server-calculated spaced review, with RLS and no direct browser table access.');
