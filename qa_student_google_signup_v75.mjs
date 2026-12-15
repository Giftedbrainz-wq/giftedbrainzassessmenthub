import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const auth = read('./auth-gateway-v59.js');
const app = read('./app.js');
const api = read('./edge-functions/api/index.js');
const html = read('./index.html');
const docs = read('./AUTHENTICATION_SETUP_V59.md');
const pkg = JSON.parse(read('./package.json'));

const loginStart = auth.indexOf('function gb59LoginMarkup(){');
const nonceStart = auth.indexOf('function gb59CreateGoogleNonce()', loginStart);
assert.ok(loginStart >= 0 && nonceStart > loginStart);
const login = auth.slice(loginStart, nonceStart);
assert.ok(login.includes("cbtRoute?'Sign in to continue':'Student Login'"));
assert.ok(login.includes('Sign in with your Google account to access this CBT'));
assert.ok(login.includes('id="gbGoogleButton"'));
assert.ok(login.includes('id="gbGoogleStatus"'));
assert.ok(login.includes('gb60-login-card gb63-login-card'),
  'The existing login-card styling and shadow must be preserved.');
assert.doesNotMatch(login, /Create Account|Sign In|OR SIGN IN WITH EMAIL|OR CREATE WITH EMAIL|type="email"|type="password"|Forgot password/);
assert.doesNotMatch(auth, /signup_with|context: 'signup'|gb59AuthMode|Create Account/);
assert.ok(auth.includes("context: 'signin'"));
assert.ok(auth.includes("text: 'continue_with'"));
assert.doesNotMatch(app, /studentAccountLoginSubmit|studentAccountRegisterSubmit|studentAccountPasswordResetRequest|studentAccountPasswordResetConfirm/);

const googleStart = api.indexOf("if (action === 'student-google-login' && request.method === 'POST')");
const dashboardStart = api.indexOf("if (action === 'student-dashboard' && request.method === 'GET')");
assert.ok(googleStart >= 0 && dashboardStart > googleStart);
const googleFlow = api.slice(googleStart, dashboardStart);
assert.ok(googleFlow.includes('verifyGoogleIdToken(credential, clientId, nonce)'));
assert.ok(googleFlow.includes('let accountCreated = false'));
assert.ok(googleFlow.includes('accountCreated = Boolean(student)'));
assert.ok(googleFlow.includes('if (!student)'));
assert.ok(googleFlow.includes('email=eq.'));
assert.ok(googleFlow.includes('createStudentSession(context, student, now)'));
assert.ok(googleFlow.includes('return json({ ...session, accountCreated })'));
assert.doesNotMatch(api, /if \(action === 'student-register'|if \(action === 'student-login'|student-password-reset-request|student-password-reset-confirm/);

assert.ok(docs.includes('one authentication option: **Continue with Google**'));
assert.match(docs, /automatically creates an active student record/);
assert.match(docs, /no separate Create Account tab/);
assert.ok(html.includes('auth-gateway-v59.js?v=65.9.14&google-only=1'));
assert.ok(html.includes('app.js?v=65.9.14&google-only=1'));
assert.equal(pkg.version, '65.9.14');
assert.ok(pkg.scripts.check.includes('qa_student_google_signup_v75.mjs'));
console.log('Google-only Student Login, first-time automatic account creation and returning-account matching checks passed.');
