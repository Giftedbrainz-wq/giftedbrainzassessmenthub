import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const api = read('./edge-functions/api/index.js');
const app = read('./app.js');
const auth = read('./auth-gateway-v59.js');
const html = read('./index.html');
const pkg = JSON.parse(read('./package.json'));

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
assert.match(app, /state\.studentPortalPage=\(studentAuth\.token&&e\.status===403\)\?'denied':'login'/);
assert.match(auth, /var cbtRoute=params\.has\('quiz'\)\|\|params\.has\('launch'\)/);
assert.match(auth, /Sign in with your Google account to access this CBT/);
assert.match(auth, /cbtRoute\?'CBT ACCESS':'STUDENT PORTAL'/);
assert.match(auth, /cbtRoute\?'Sign in to continue':'Student Login'/);
assert.match(auth, /if \(gbHasPendingProtectedRoute\(\)\) \{ location\.reload\(\); return; \}/);
assert.match(auth, /'quiz','result','resultToken','library','pool','launch'/);
assert.match(html, /auth-gateway-v59\.js\?v=65\.9\.12/);
assert.match(html, /app\.js\?v=65\.9\.12/);
assert.equal(pkg.version, '65.9.12');
console.log('PASS: unauthenticated CBTs require Google sign-in, keep the original assessment route, and return to the CBT after authentication; Biltz challenge routes retain their explicit exception.');
