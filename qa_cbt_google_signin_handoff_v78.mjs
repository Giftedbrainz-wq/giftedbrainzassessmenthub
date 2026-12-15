import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const api = read('./edge-functions/api/index.js');
const app = read('./app.js');
const auth = read('./auth-gateway-v59.js');
const html = read('./index.html');
const pkg = JSON.parse(read('./package.json'));

const learnerGateStart = api.indexOf('const learnerOnlyActions = new Set([');
const learnerGateEnd = api.indexOf("if (action === 'student-programme-access'", learnerGateStart);
assert.ok(learnerGateStart >= 0 && learnerGateEnd > learnerGateStart);
const learnerGate = api.slice(learnerGateStart, learnerGateEnd);
assert.match(learnerGate, /const signedInStudent = await studentSessionForRequest\(context, request\)/);
assert.match(learnerGate, /if \(!signedInStudent\) return json\(\{ error: 'Sign in to your Gifted Brainz account before accessing this resource\.', studentAccountRequired: true \}, 401\)/);
const catalogue = api.slice(api.indexOf("if (action === 'student-learning-catalogue' && request.method === 'GET')"), api.indexOf('// Public Daily Challenge endpoints'));
assert.match(catalogue, /if\(!student\)return json\(\{ error: 'Sign in to your Gifted Brainz account before accessing this resource\.', studentAccountRequired: true \}, 401\)/);

const gate = api.slice(api.indexOf('async function checkStudentQuizAccess'), api.indexOf('const loginFailures', api.indexOf('async function checkStudentQuizAccess')));
assert.match(gate, /async function checkStudentQuizAccess\(context, request, quizId, options = \{\}\)/);
assert.match(gate, /if \(!student && options\.allowAnonymous !== true\)/);
assert.match(gate, /Sign in with your Google account to continue to this CBT/);
assert.ok(gate.indexOf('if (!student && options.allowAnonymous !== true)') < gate.indexOf("if (access.access_mode === 'public' && !planGated)"), 'Unauthenticated students must be prompted before public CBT access is granted.');

const publicRoute = api.slice(api.indexOf("if (action === 'public-quiz' && request.method === 'GET')"), api.indexOf("if (action === 'feedback-submit'"));
assert.match(publicRoute, /allowAnonymous:Boolean\(biltzSlug\)/);
const attemptRoute = api.slice(api.indexOf("if (action === 'attempt-start' && request.method === 'POST')"), api.indexOf("if (action === 'attempt-submit'"));
assert.match(attemptRoute, /allowAnonymous:Boolean\(challengeSlug\)/);
const mediaRoute = api.slice(api.indexOf("if (action === 'question-media' && request.method === 'GET')"), api.indexOf("if (action === 'attempt-study-feedback'"));
assert.match(mediaRoute, /allowAnonymous:Boolean\(mediaBiltzSlug\)/);

assert.match(app, /state\.studentPendingQuizSlug=slug/);
assert.match(app, /function showStudentGoogleSignInForProtectedResource\(message\)/);
const libraryLoader = app.slice(app.indexOf('async function loadLibrary(slug)'), app.indexOf('function resourceActivationStorageKey'));
const poolLoader = app.slice(app.indexOf('async function loadPool(slug)'), app.indexOf('function renderStudentPool'));
const resultTokenLoader = app.slice(app.indexOf('function loadResultToken(token)'), app.indexOf('function copyResultsUrl'));
const resultSlugLoader = app.slice(app.indexOf('async function loadResult(slug)'), app.indexOf('function copyResultsUrl'));
for (const [name, loader] of [['library',libraryLoader],['pool',poolLoader],['result token',resultTokenLoader],['result slug',resultSlugLoader]]) {
  assert.match(loader, /e\.payload\?\.studentAccountRequired/, name+' must recognise a student sign-in response');
  assert.match(loader, /showStudentGoogleSignInForProtectedResource/, name+' must show Google sign-in');
}
assert.match(api, /const googleName = identity\.fullName \|\| student\.full_name/);
assert.match(api, /body: \{ full_name: googleName, updated_at:/);
assert.match(api, /STUDENT_IDLE_SESSION_MS = 14 \* 24 \* 60 \* 60 \* 1000/);

assert.match(app, /state\.studentPortalPage=\(studentAuth\.token&&e\.status===403\)\?'denied':'login'/);
assert.match(auth, /var challengeRoute=params\.has\('challenge'\);/);
assert.match(auth, /var cbtRoute=params\.has\('quiz'\)\|\|params\.has\('launch'\)\|\|challengeRoute/);
assert.match(auth, /challengeRoute\?'THEORY QUESTION ACCESS':\(cbtRoute\?'CBT ACCESS':'STUDENT PORTAL'\)/);
assert.match(auth, /challengeRoute\?'Sign in to enter the question':\(cbtRoute\?'Sign in to continue':'Student Login'\)/);
assert.match(auth, /cbtRoute\?'Sign in to continue':'Student Login'/);
assert.match(auth, /if \(gbHasPendingProtectedRoute\(\)\) \{ location\.reload\(\); return; \}/);
assert.match(html, /auth-gateway-v59\.js\?v=65\.9\.14/);
assert.match(html, /app\.js\?v=65\.9\.14/);
assert.equal(pkg.version, '65.9.14');
assert.equal(pkg.version, '65.9.13');
console.log('PASS: unauthenticated CBTs require Google sign-in, keep the original assessment route, and return to the CBT after authentication; Biltz challenge routes retain their explicit exception.');
