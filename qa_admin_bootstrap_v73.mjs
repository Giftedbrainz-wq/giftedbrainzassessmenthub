import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('./app.js');
const api = read('./edge-functions/api/index.js');
const html = read('./index.html');
const pkg = JSON.parse(read('./package.json'));

assert.match(api, /sbRpc\(context,\s*'gb_admin_bootstrap_counts'/,
  'The administrator bootstrap must use the existing database count-summary RPC.');
assert.doesNotMatch(api, /const quizQuestions = await read\('CBT questions'/,
  'The administrator bootstrap must not download all CBT question content.');
assert.doesNotMatch(api, /const poolQuestionTopics = await read\('Question Pool question counts'/,
  'The administrator bootstrap must not download every Question Pool question-count row.');
assert.match(api, /action === 'admin-quiz-questions'/,
  'The API must expose an authenticated per-CBT question loader.');
assert.match(api, /quiz_id=eq\.\$\{enc\(quizId\)\}/,
  'The lazy question loader must scope its query to the selected CBT.');
assert.match(api, /questionsLoaded: false/,
  'Bootstrap quiz metadata must mark full question content as not yet loaded.');
assert.match(app, /function quizQuestionCount\(/,
  'The administrator interface must use count metadata instead of full question arrays.');
assert.match(app, /function loadQuizQuestionContent\(/,
  'The frontend must provide an on-demand CBT question-content loader.');
assert.match(app, /api\('admin-quiz-questions'/,
  'The on-demand loader must call the authenticated per-CBT API route.');
assert.match(app, /function openQuizBuilder\(/,
  'Opening the Question Builder must fetch the selected CBT question content.');
assert.match(app, /Loading questions\.\.\./,
  'The Question Builder must show a loading state while its questions are fetched.');
assert.match(app, /Retry loading questions/,
  'The Question Builder must offer retry without losing saved question data.');
assert.match(html, /app\\.js\\?v=65\\.9\\.19/,
  'The repaired application script must use a fresh cache key.');
assert.equal(pkg.version, '65.9.19',
  'The application package version must match the repair release.');
assert.match(pkg.scripts.check, /qa_admin_bootstrap_v73\.mjs/,
  'The new regression test must run as part of npm run check.');

console.log('Administrator bootstrap and lazy CBT question-loading regression checks passed.');
