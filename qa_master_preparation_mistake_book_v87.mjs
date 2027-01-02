import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const api = read('./edge-functions/api/index.js');
const workspace = read('./student-workspace-v59.js');
const css = read('./master-dark-system-v67.css');

const start = api.indexOf("if (action === 'student-mistake-book' && request.method === 'GET')");
const end = api.indexOf('// Administrator-only student, cohort and assessment access management.', start);
assert.ok(start >= 0 && end > start, 'The student Mistake Book API route must exist.');
const route = api.slice(start, end);

assert.match(route, /studentSessionForRequest\(context, request\)/,
  'The Mistake Book must require an authenticated student session.');
assert.match(route, /student_id=eq\.\$\{enc\(student\.id\)\}/,
  'The Mistake Book query must be scoped to the signed-in student.');
assert.match(route, /status=eq\.submitted/);
assert.match(route, /limit=20/, 'Mistake Book analysis must be bounded.');
assert.match(route, /\['published', 'archived'\]\.includes\(quiz\.status\)/);
assert.match(route, /quiz\.result_released !== true/);
assert.match(route, /settings\.resultEnabled !== false && settings\.reviewEnabled !== false/);
assert.match(route, /questionsForStoredChoice\(allQuestions, settings, attempt\.student_data, \{ allowLegacySubmitted: true \}\)/,
  'Optional-subject choice and legacy submitted-attempt handling must match the released result.');
assert.match(route, /answer\?\.is_correct === true/);
assert.match(route, /String\(question\.topic \|\| ''\)\.trim\(\) \|\| 'Unclassified'/);
assert.match(route, /ensureAttemptResultToken\(context, attempt\)/);
assert.match(route, /attempts: \[\]/);
assert.match(route, /groups: sortedGroups/);
assert.doesNotMatch(route, /student_name|student_email|phone_number/,
  'The response must not expose identity fields.');

const resultAccessStart = api.indexOf("if (action === 'result-access' && request.method === 'GET')");
const resultAccessEnd = api.indexOf("\n\n    if (action ===", resultAccessStart + 10);
const resultAccess = api.slice(resultAccessStart, resultAccessEnd);
assert.match(resultAccess, /resultOwner = await studentSessionForRequest/);
assert.match(resultAccess, /String\(resultOwner\.id\) !== String\(tokenAttempt\.student_id\)/,
  'The linked full correction report must still enforce attempt ownership.');
assert.match(resultAccess, /if \(!quiz\.result_released\)/);

assert.match(workspace, /\['dashboard','assessments','libraries','pools','my-academy','results','preparation'/);
assert.match(workspace, /\['preparation','book-open','Preparation Centre'\]/);
assert.match(workspace, /api\('student-mistake-book'/);
assert.match(workspace, /function studentAccountPreparationPage\(/);
assert.match(workspace, /incorrect or unanswered questions/);
assert.match(workspace, /Open corrections/);
assert.match(workspace, /resultToken=/);
assert.match(workspace, /window\.loadStudentMistakeBook=loadStudentMistakeBook/);
assert.match(css, /\.gb-preparation-mistake-card/);
assert.match(css, /\.gb-preparation-mistake-result-link/);
assert.match(css, /@media \(max-width: 650px\)[\s\S]*?\.gb-preparation-mistake-links/);

console.log('PASS: Preparation Centre Mistake Book is student-scoped, limited to released/review-enabled attempts, respects selected subjects, and links to account-protected full corrections.');
