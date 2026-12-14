import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const auth = read('./auth-gateway-v59.js');
const app = read('./app.js');
const api = read('./edge-functions/api/index.js');
const html = read('./index.html');
const docs = read('./AUTHENTICATION_SETUP_V59.md');
const pkg = JSON.parse(read('./package.json'));

const signupStart = auth.indexOf("}else if(mode==='signup'){");
const forgotStart = auth.indexOf("}else if(mode==='forgot'){");
assert.ok(signupStart >= 0 && forgotStart > signupStart);
const signup = auth.slice(signupStart, forgotStart);
assert.ok(signup.includes('gbGoogleButton'));
assert.ok(signup.includes('gbGoogleStatus'));
assert.ok(signup.includes('OR CREATE WITH EMAIL'));
assert.ok(auth.includes("text: googleMode === 'signup' ? 'signup_with' : 'continue_with'"));
assert.ok(auth.includes('context: googleMode'));
assert.ok(auth.includes('state.googleInitializedMode !== googleMode'));

const errors = app.slice(app.indexOf("const GB_STUDENT_SUPPORT_MESSAGE"), app.indexOf("function gbStudentSafeToastText"));
assert.ok(errors.includes('GB_STUDENT_EMAIL_SETUP_MESSAGE'));
assert.ok(errors.includes('Email verification is not available right now'));
assert.ok(errors.includes('gbStudentSafePublicErrorMessage'));
assert.ok(errors.includes('We could not send'));
assert.ok(auth.includes("toast(result.accountCreated ? 'Your Gifted Brainz account has been created with Google.'"));

const googleStart = api.indexOf("if (action === 'student-google-login' && request.method === 'POST')");
const registerStart = api.indexOf("if (action === 'student-register' && request.method === 'POST')");
assert.ok(googleStart >= 0 && registerStart > googleStart);
const googleFlow = api.slice(googleStart, registerStart);
assert.ok(googleFlow.includes('verifyGoogleIdToken(credential, clientId, nonce)'));
assert.ok(googleFlow.includes('let accountCreated = false'));
assert.ok(googleFlow.includes('accountCreated = Boolean(student)'));
assert.ok(googleFlow.includes('gb_student_email_verifications'));
assert.ok(googleFlow.includes('return json({ ...session, accountCreated })'));

const emailSignup = api.slice(registerStart, api.indexOf("if (action === 'student-resend-email-code'", registerStart));
assert.ok(emailSignup.includes('RESEND_API_KEY'));
assert.ok(emailSignup.includes('RESEND_FROM_EMAIL'));
assert.ok(emailSignup.includes('Email verification is temporarily unavailable'));
assert.ok(emailSignup.includes('sendPortalEmail('));
assert.ok(docs.includes('RESEND_API_KEY'));
assert.ok(docs.includes('RESEND_FROM_EMAIL'));
assert.ok(docs.includes('Gifted Brainz Tutorial'));
assert.ok(docs.includes('If no Gifted Brainz student account exists'));
assert.ok(html.includes('app.js?v=65.9.4'));
assert.equal(pkg.version, '65.9.4');
assert.ok(pkg.scripts.check.includes('qa_student_google_signup_v75.mjs'));

console.log('Student Google account creation and email-verification configuration regression checks passed.');
