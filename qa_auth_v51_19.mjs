import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const portal = read('./academy-portal.js');
const apiSource = read('./edge-functions/api/index.js');
const html = read('./index.html');
const portalCss = read('./academy-portal.css');
const appearanceCss = read('./appearance-v51.18.css');
const portalAuth = portal.slice(portal.indexOf('function authView'), portal.indexOf('async function afterSignIn'));
const signupRoute = apiSource.slice(apiSource.indexOf("if (action === 'academy-signup'"), apiSource.indexOf("if (action === 'academy-catalog'"));
const userVerifier = apiSource.slice(apiSource.indexOf('async function verifyAcademyUser'), apiSource.indexOf('async function withConcurrency'));

assert.match(portalAuth, /name="email"/, 'Email input is rendered');
assert.match(portalAuth, /name="password"/, 'Password input is rendered');
assert.match(portalAuth, /data-academy-mode="signup"/, 'Students can open account creation');
assert.match(portalAuth, /data-academy-mode="reset"/, 'Forgot-password action remains available');
assert.match(portalAuth, /Continue with Google/, 'Google sign-in remains available');
assert.match(portal, /signInWithPassword\(/, 'Email/password login uses Supabase password auth');
assert.match(portal, /signInWithOAuth\(\{provider:'google'/, 'Google OAuth flow remains wired');
assert.match(portal, /resetPasswordForEmail\(/, 'Password recovery link flow remains wired');
assert.match(portal, /updateUser\(\{password:/, 'Password recovery can set a new password');
assert.match(portal, /action=academy-signup/, 'Registration calls the server-side signup endpoint');
assert.doesNotMatch(portal, /auth\.signUp\(/, 'Browser does not create accounts with confirmation-email signup');
assert.doesNotMatch(portal, /SUPABASE_SECRET_KEY|service_role/i, 'No privileged Supabase key is referenced by browser code');

assert.match(signupRoute, /\/auth\/v1\/admin\/users/, 'Server creates users through the Supabase Admin API');
assert.match(signupRoute, /email_confirm:\s*true/, 'Server confirms newly created email accounts');
assert.match(signupRoute, /academySignupAllowed\(/, 'Account creation is rate limited');
assert.match(signupRoute, /const origin/, 'Account creation checks the request origin');
assert.match(signupRoute, /sbKey\(context\)/, 'Privileged key is read server-side only');
assert.doesNotMatch(userVerifier, /email_confirmed_at|confirmed_at/, 'Valid access tokens are not rejected for missing email confirmation');

assert.match(portalCss, /academy-email-auth-card/, 'Email auth form has responsive styling');
assert.match(appearanceCss, /academy-email-auth-card/, 'Email auth form has dark-mode styling');
assert.match(html, /academy-portal\.js\?v=51\.19\.0/, 'Updated student portal script cache version is referenced');
assert.match(html, /academy-portal\.css\?v=51\.19\.0/, 'Updated student portal CSS cache version is referenced');
assert.match(html, /appearance-v51\.18\.css\?v=51\.19\.0/, 'Updated appearance CSS cache version is referenced');

console.log('Authentication regression checks passed.');
