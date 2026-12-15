import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('./app.js');
const api = read('./edge-functions/api/index.js');
const auth = read('./auth-gateway-v59.js');
const daily = read('./daily-challenge-v51.11.js');
const index = read('./index.html');
const migration = read('./supabase/migrations/20261215113000_theory_question_programme_resources_google_identity.sql');

assert.match(daily, /name="groupKey" list="dailyGroupNames"/, 'Theory Question editor should offer existing question sets.');
assert.match(daily, /numbers questions automatically in the order they are added/i, 'Question sets should explain automatic numbering.');
assert.doesNotMatch(daily, /name="groupOrder"/, 'Administrators should no longer enter question positions manually.');
assert.match(daily, /Sign in with your Google account to enter this Theory Question/, 'Daily Challenge must require Google sign-in.');
assert.doesNotMatch(daily, /Sign in with your email to continue/, 'Daily Challenge must not request email-only identity.');
assert.match(auth, /challengeRoute=params\.has\('challenge'\)/, 'The auth gateway should recognise Daily Challenge URLs.');
assert.match(auth, /THEORY QUESTION ACCESS/, 'The auth gateway should identify the Theory Question sign-in route.');
assert.match(api, /'challenge-public','challenge-submit'/, 'Daily Challenge read and submit endpoints must be learner-only.');
assert.match(api, /student_id:student\.id/, 'Daily Challenge submissions should be associated with the authenticated student.');
assert.match(api, /'theory_question'/, 'Programme resource handling should include Theory Questions.');
assert.match(app, /data-programme-resource="theory_question"/, 'The Academy resource picker should let administrators assign Theory Questions.');
assert.match(app, /studentAccountOpenTheoryQuestion/, 'The student resource card should open the assigned Theory Question.');
assert.match(app, /qCoverImagePreview/, 'The quiz editor should show a cover image preview.');
assert.match(app, /clearQuizCoverImage/, 'The quiz editor should let administrators remove a cover image.');
assert.match(index, /leaderboard-refinement-v80\.css/, 'The improved leaderboard stylesheet should be loaded.');
assert.match(migration, /ADD COLUMN IF NOT EXISTS student_id uuid/, 'The migration should add student ownership to theory submissions.');
assert.match(migration, /REFERENCES public\.gb_students\(id\)/, 'Theory submissions should reference a real student account.');
assert.match(migration, /v_type='theory_question'/, 'The programme resource RPC should validate Theory Question IDs.');
assert.match(migration, /status IN \('draft','published'\)/, 'Archived Theory Questions must not be assigned.');

console.log('Theory Questions, Academy resource, quiz cover and Google sign-in checks passed.');
