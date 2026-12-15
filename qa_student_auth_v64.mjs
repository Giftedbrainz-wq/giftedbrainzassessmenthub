import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const auth = read('./auth-gateway-v59.js');
const app = read('./app.js');
const api = read('./edge-functions/api/index.js');
const html = read('./index.html');
const migration = read('./supabase/migrations/20261212122252_gb_student_email_verification_v63.sql');

assert.match(auth, /Continue with your Google account/);
assert.match(auth, /id="gbGoogleButton"/);
assert.match(auth, /text: 'continue_with'/);
assert.match(auth, /context: 'signin'/);
assert.match(auth, /gb60-login-card gb63-login-card/);
assert.doesNotMatch(auth, /Create Account|OR SIGN IN WITH EMAIL|OR CREATE WITH EMAIL|type="email"|type="password"|Forgot password/);
assert.doesNotMatch(app, /studentAccountLoginSubmit|studentAccountRegisterSubmit|studentAccountPasswordResetRequest|studentAccountPasswordResetConfirm/);
assert.doesNotMatch(api, /if \(action === 'student-register'|if \(action === 'student-login'|student-password-reset-request|student-password-reset-confirm/);
assert.match(api, /Gifted Brainz Tutorial </);
assert.match(api, /STUDENT_IDLE_SESSION_MS = 14 \* 24 \* 60 \* 60 \* 1000/);
assert.match(api, /verifyGoogleIdToken/);
assert.match(api, /claims\.email_verified/);
assert.match(api, /claims\.nonce !== expectedNonce/);
assert.doesNotMatch(api, /Use a Gmail or Google Workspace account for automatic Google sign-in/);
assert.match(auth, /gb59GoogleScriptWaitAttempts >= 20/);
assert.match(auth, /gb59RetryGoogleSignIn/);
assert.match(auth, /Google sign-in could not finish loading/);

assert.match(migration, /gb_student_email_verifications/);
assert.match(migration, /enable row level security/i);
assert.match(migration, /revoke all on table public.gb_student_email_verifications from anon, authenticated/i);
assert.doesNotMatch(api, /student-password-reset-request|student-password-reset-confirm/);
assert.match(html, /auth-gateway-v59\.js\?v=65\.9\.14/);
const workspace = read('./student-workspace-v59.js');
const adminApp = app;
assert.match(workspace, /programmeSubscriptionRows\.find\(function\(item\)\{return item\.status==='active';\}\)/);
assert.match(workspace, /Subscription expires in/);
assert.match(workspace, /pendingRenewal/);
assert.match(adminApp, /gb-academy-expiry-warning/);
assert.match(adminApp, /daysToExpiry/);
assert.match(adminApp, /Renewal payment submitted/);
assert.match(adminApp, /pending&&paidAccessActive/);
assert.match(api, /Your Gifted Brainz programme payment has been verified/);
assert.match(api, /programme access is now active/);
assert.match(api, /renewalScheduled/);
assert.match(api, /current access remains active until then/);
assert.match(html, /academy-lms-v54\.css\?v=65\.6\.0/);
assert.match(html, /student-workspace-v59\.js\?v=65\.9\.11/);
assert.doesNotMatch(adminApp, /Import CBT Library assessments|programme-library-migrate|admin-academy-library-migrate/,
  'Whole-library CBT imports must be removed from the Academy topic workflow.');
assert.doesNotMatch(api, /admin-academy-library-migrate/,
  'The API must not expose a whole-library import route.');
assert.match(adminApp, /academyOpenTopicResourceMenu/,
  'Topics must expose a single Add Resource entry point.');
assert.match(adminApp, /idsByQuiz\.has\(String\(row\.id\)\)/,
  'CBT selection must list individual tests connected to a CBT Library.');
assert.match(adminApp, /Select assignments from Theory Questions/,
  'Assignments must be selected from individual Theory Questions.');
assert.match(adminApp, /data-programme-resource="assignment"/,
  'A selected Theory Question must be stored as a topic assignment.');
assert.match(api, /action\.startsWith\('admin-academy'\)[\s\S]{0,180}isAdmin\(context, request\)/);
assert.match(libraryMigration, /cbt_library_items/);
assert.match(libraryMigration, /status=eq\.published/);
assert.match(libraryMigration, /select=id,access_mode&status=eq\.published/);
assert.match(libraryMigration, /row\.access_mode==='private'&&programme\.access_mode!=='private'/);
assert.match(libraryMigration, /privateCbtSkippedCount/);
assert.match(libraryMigration, /library\.access_mode==='private'&&programme\.access_mode!=='private'/);
assert.match(libraryMigration, /only be imported into a private Academy programme/);
assert.match(libraryMigration, /gb_admin_save_academy_programme_resources/);
assert.match(libraryMigration, /existingResources/);
assert.match(libraryMigration, /subjectCourseId:String\(row.subject_course_id\|\|'\'\)/);
assert.match(libraryMigration, /resourceType:String\(row.resource_type\|\|'\'\)/);
assert.match(libraryMigration, /resourceId:String\(row.resource_id\|\|'\'\)/);
assert.match(libraryMigration, /subjectCourseId/);
assert.match(libraryMigration, /source library were preserved/);
assert.match(html, /app\.js\?v=65\.9\.15/);
const adminBootstrapStart = api.indexOf("if (action === 'admin-academy' && request.method === 'GET')");
const adminBootstrapEnd = api.indexOf("if (action === 'admin-academy-programme-delete'", adminBootstrapStart);
assert.ok(adminBootstrapStart >= 0 && adminBootstrapEnd > adminBootstrapStart);
const adminBootstrap = api.slice(adminBootstrapStart, adminBootstrapEnd);
assert.match(adminBootstrap, /gb_student_group_members', 'select=group_id,student_id'/);
assert.doesNotMatch(adminBootstrap, /gb_student_group_members', 'select=id/);
assert.match(app, /p==='academy'&&!state\.academyAdminLoaded\)loadAcademyAdminData\(\)/);
assert.match(app, /Academy could not be displayed/);
assert.match(html, /gb-page-loading/);
assert.match(html, /Loading\.\.\./);
console.log('Portal entry loading, Academy, authentication, subscriptions and selective CBT resource regression checks passed.');
