import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const html = read('./index.html');
const app = read('./app.js');
const auth = read('./auth-gateway-v59.js');
const feedback = read('./global-feedback-v63.js');
const typography = read('./unified-typography.css');
const loadingCss = read('./brand-and-loading-v63.css');
const academyRefinementCss = read('./academy-refinement-v66.css');
const studentWorkspace = read('./student-workspace-v59.js');
const api = read('./edge-functions/api/index.js');
const programmeSchema = read('./supabase/migrations/20261212182435_academy_programme_v65.sql');
const entitlementSchema = read('./supabase/migrations/20261212194047_academy_programme_entitlement_ids_text_v66.sql');
const planCompatibilitySchema = read('./supabase/migrations/20261212195122_academy_plan_entitlement_text_cast_v67.sql');
const packageJson = JSON.parse(read('./package.json'));
assert.match(html, /Please contact the administrator for assistance/);
assert.doesNotMatch(html, /EdgeOne deployment|check the EdgeOne|deployment settings/i);
assert.match(html, /window\.location\.reload\(\)/);
assert.match(html, /20000/);
for (const id of ['gbAppScript','gbAuthGatewayScript','gbPublicHomeScript','gbGlobalFeedbackScript','gbStudentWorkspaceScript']) assert.ok(html.includes(id));
// v65.7.7: Ask AI must load its safe Markdown formatter, or app.js silently
// falls back to escaped plain text and loses structure/maths formatting.
assert.match(html, /study-ai-format-v51\.6\.js/);
assert.ok(app.includes('window.GiftedStudyAiFormat'));
assert.match(app, /GB_STUDENT_SUPPORT_MESSAGE/);
assert.match(app, /function gbStudentSafeError/);
assert.match(app, /throw gbStudentSafeError\(e\)/);
assert.match(app, /throw gbStudentSafeError\(lastError\)/);
assert.match(app, /function gbStudentSafeToastText/);
assert.match(auth, /Google sign-in is temporarily unavailable\. Please contact the administrator\./);
const googlePrepareStart = auth.indexOf('function gb59PrepareGoogleSignIn()');
const googleMountStart = auth.indexOf('function gb59MountGoogleButton()', googlePrepareStart);
assert.ok(googlePrepareStart >= 0 && googleMountStart > googlePrepareStart);
const googlePrepare = auth.slice(googlePrepareStart, googleMountStart);
assert.match(googlePrepare, /if \(state\.googleAuthConfigLoading\) return;/);
assert.match(googlePrepare, /if \(state\.googleAuthConfigLoaded\) \{[\s\S]*?gb59MountGoogleButton\(\);[\s\S]*?return;/);
assert.match(googlePrepare, /state\.googleAuthConfigLoading = true;/);
const googleMountEnd = auth.indexOf('async function handleGoogleCredential', googleMountStart);
const googleMount = auth.slice(googleMountStart, googleMountEnd);
assert.match(googleMount, /if \(!state\.googleAuthConfigLoaded\)[\s\S]*?gb59PrepareGoogleSignIn\(\);[\s\S]*?return;/);
assert.match(html, /auth-gateway-v59\.js\?v=65\.9\.14/);
assert.match(html, /app\.js\?v=65\.9\.18/);

assert.ok(app.includes('state.studentAcademyError=gbStudentSafeError(error).message'));
assert.ok((app.match(/esc\(gbStudentSafeError\(e\)\.message\)/g)||[]).length>=3);
assert.ok(app.includes('status.textContent=gbStudentSafeError(error).message'));

const fullPageClassifier = feedback.slice(feedback.indexOf('function isFullPageOperation'), feedback.indexOf('function makeOverlay'));
assert.match(fullPageClassifier, /'health'[\s\S]*?'attempt-start'/);
assert.doesNotMatch(fullPageClassifier, /details\.method===['"]GET['"]\|\|details\.method===['"]HEAD['"]/);
assert.match(feedback, /function makeCompactIndicator/);
assert.match(feedback, /function scheduleCompactIndicator/);
assert.match(feedback, /var compact=!fullPage&&\(details\.feedback==='compact'\|\|\(!candidateReady&&isCompactOperation\(details\)\)\)/);
assert.match(feedback, /if\(ticket\.compact\)[\s\S]*?compactActive=Math\.max/);
assert.match(feedback, /var silent=!fullPage&&!compact&&!inline/);
assert.match(feedback, /if\(ticket\.silent\)return/);
assert.match(feedback, /if\(feedback==='none'\)return null/);
assert.match(feedback, /function isCompactOperation/);
assert.doesNotMatch(feedback, /messageSteps|setLoaderMessage|messageTimer/);
assert.match(feedback, /gb63-compact-label[^>]*>Loading\.\.\./);
assert.match(feedback, /gb63-page-spinner[\s\S]*?Loading\.\.\./);
assert.match(app, /feedback='auto'/);
assert.match(app, /gbFeedback:feedback/);
const dashboardHydration = studentWorkspace.slice(studentWorkspace.indexOf('async function loadStudentAccountDashboard'), studentWorkspace.indexOf('function studentWorkspacePerformanceChart'));
assert.match(dashboardHydration, /api\('portal-public',\{feedback:'none'\}\)/);
assert.match(dashboardHydration, /api\('academy-public',\{feedback:'none'\}\)/);
assert.match(dashboardHydration, /api\('student-academy',\{feedback:'none'\}\)/);
assert.match(dashboardHydration, /api\('student-engagement',\{feedback:'none'\}\)/);
assert.match(studentWorkspace, /var optionalReads=await Promise\.allSettled/);
assert.match(studentWorkspace, /state\.studentPendingProgrammeId/);
assert.match(app, /feedback:silent\?'none':'auto'/);
assert.match(app, /feedback:showLoading\?'auto':'none'/);
assert.match(feedback, /compactActive\+\+/);
assert.match(feedback, /else if\(inline\)/);
assert.match(feedback, /else if\(compact\)/);

assert.match(academyRefinementCss, /\.gb63-compact-indicator\.is-visible/);
assert.match(academyRefinementCss, /font:600 16px/);
assert.match(academyRefinementCss, /inset:auto auto auto 50%/);
assert.match(typography, /body\{font-size:14px/);
assert.match(html, /global-feedback-v63\.js\?v=65\.9\.11/);
assert.match(html, /brand-and-loading-v63\.css\?v=65\.8\.1/);
assert.match(html, /unified-typography\.css\?v=64\.2\.0/);
const portalHomeFallback = app.slice(app.indexOf('function portalHome()'), app.indexOf('function portalPage()'));
assert.match(portalHomeFallback, /The academy homepage could not be opened/);
assert.match(portalHomeFallback, /startup-retry/);
assert.doesNotMatch(portalHomeFallback, /gb63-loader-progress/);
assert.match(html, /public-home-v60\.js\?v=65\.9\.10/);



assert.match(fullPageClassifier, /'attempt'/);
const compactClassifier = feedback.slice(feedback.indexOf('function isCompactOperation'), feedback.indexOf('function makeOverlay'));
assert.match(compactClassifier, /'feedback-list'[\s\S]*?'admin-intelligence-topics'/);
assert.doesNotMatch(compactClassifier, /'admin-students'|'admin-academy'|'admin-engagement'|'admin-intelligence'|'student-academy'|'student-engagement'|'public-library'|'public-pool'|'certificate-verify'/);

assert.doesNotMatch(compactClassifier, /'portal-public'|'academy-public'/);
assert.ok(app.includes("async function loadAdmin(showRecovery=false,feedback='auto')"));
assert.ok(app.includes("async function refreshAdmin(message){const ok=await loadAdmin(false,'none')"));
assert.ok(app.includes("async function loadStudentAdminData(silent=false)"));
assert.ok(app.includes("async function loadAcademyAdminData(silent=false)"));
assert.ok(app.includes("async function loadOperationsData(silent=false)"));
assert.ok(app.includes("await loadStudentAdminData(true)"));
assert.ok(app.includes("await loadAcademyAdminData(true)"));
assert.ok(app.includes("await loadOperationsData(true)"));
assert.ok(app.includes("api('pool-study-position',{method:'POST',body,feedback:'none'})"));
const poolProgressRefresh = app.slice(app.indexOf('async function refreshPoolProgress'), app.indexOf('async function poolSubmitPractice'));
assert.match(poolProgressRefresh, /feedback:'none'/);
const libraryLoader = app.slice(app.indexOf('async function loadLibrary(slug)'), app.indexOf('function resourceActivationStorageKey'));
const poolLoader = app.slice(app.indexOf('async function loadPool(slug)'), app.indexOf('function renderStudentPool'));
const certificateLoader = app.slice(app.indexOf('async function loadCertificateVerification(code)'));
assert.doesNotMatch(libraryLoader, /studentLoadingMarkup/);
assert.doesNotMatch(poolLoader, /studentLoadingMarkup/);
assert.doesNotMatch(certificateLoader, /studentLoadingMarkup/);
const examLoadingMarkup = app.slice(app.indexOf('function studentLoadingMarkup'), app.indexOf('function renderStudent()'));
assert.match(examLoadingMarkup, /gb-page-loading/);
assert.match(examLoadingMarkup, /Loading\.\.\./);
assert.doesNotMatch(examLoadingMarkup, /Setting up a focused examination experience|ONLINE ASSESSMENT WORKSPACE|Preparing your assessment/);

assert.match(libraryLoader, /gb-page-loading/);
assert.match(libraryLoader, /gb63-small-loading/);
assert.match(libraryLoader, /Loading\.\.\./);
assert.match(poolLoader, /gb-page-loading/);
assert.match(poolLoader, /gb63-small-loading/);
assert.match(poolLoader, /Loading\.\.\./);
assert.match(certificateLoader, /gb-page-loading/);
assert.match(certificateLoader, /gb63-small-loading/);
assert.match(certificateLoader, /Loading\.\.\./);
assert.match(app, /question-image-loading" role="status"><span class="gb63-small-loading"/);
assert.doesNotMatch(app, /question-image-spinner|Loading question diagram…|Loading question analytics…/);
assert.match(app, /function quizAnalyticsPanel\(\)\{const r=state\.analyticsDetail;if\(r\.loading\)return '<div class="gb-page-loading"/);



assert.match(html, /student-workspace-v61\.css\?v=65\.0\.0/);
assert.match(html, /student-workspace-v59\.js\?v=65\.9\.11/);
assert.equal(packageJson.version, '65.9.19');
const compactMarkup = feedback.slice(feedback.indexOf('function makeCompactIndicator'), feedback.indexOf('function setCompactMessage'));
assert.match(compactMarkup, /gb63-compact-label.*Loading\.\.\./);
const overlayMarkup = feedback.slice(feedback.indexOf('function makeOverlay(action)'), feedback.indexOf('function makeCompactIndicator'));
assert.match(overlayMarkup, /gb63-page-spinner/);
assert.match(overlayMarkup, /Loading\.\.\./);
assert.doesNotMatch(overlayMarkup, /Please wait|Opening your|Preparing your/);
assert.doesNotMatch(fullPageClassifier, /'public-library'|'public-pool'/);
assert.match(studentWorkspace, /workspacePages=\['dashboard','dashboard-error','assessments','libraries','pools','my-academy'/);
assert.match(studentWorkspace, /\['pools','puzzle','Question Pools'\]/);
assert.match(studentWorkspace, /\['my-academy','book-open','My Academy'\]/);
assert.match(studentWorkspace, /var allowed=\['dashboard','assessments','libraries','pools','my-academy'/);
assert.match(api, /if \(action === 'public-library' && request.method === 'GET'\)/);
assert.match(api, /libraries:\(libraries\|\|\[\]\)\.map\(library/);
assert.doesNotMatch(api, /The separate CBT Library has been retired/);

const studentHydration = studentWorkspace.slice(studentWorkspace.indexOf('async function loadStudentAccountDashboard'), studentWorkspace.indexOf('function studentWorkspacePerformanceChart'));
assert.match(studentHydration, /api\('portal-public',\{feedback:'none'\}\)/);
assert.match(studentHydration, /api\('academy-public',\{feedback:'none'\}\)/);
assert.match(studentHydration, /state\.academyProgrammes=academyCatalogueResult\.status==='fulfilled'/);
assert.match(studentHydration, /state\.studentPendingProgrammeId/);
assert.match(studentWorkspace, /Your programmes, subject progress, current and upcoming topics, and learning resources/);
assert.doesNotMatch(studentWorkspace, /Completed by administrator/, 'Student progress must be based on the signed-in student record.');
assert.match(studentWorkspace, /Awaiting payment verification/);
assert.match(app, /function openAcademyProgrammeSignIn\(programmeId\)/);
assert.match(app, /student-programme-subscription-request/);
assert.match(app, /Subscribe to unlock the programme subjects, topics, learning resources and assigned assessments/);
assert.match(app,/const paid=price>0/);
assert.match(app,/const paidAccessActive=!paid\|\|Boolean\(activeSubscription\)/);
assert.match(api, /student-programme-subscription-request/);
assert.match(api, /studentEntitledResourceIds\(context, student\.id, 'programme'\)/);
assert.match(api, /async function programmeResourceGate/);
assert.match(api, /'question_pool','question_bank'/);
assert.match(api, /publishedPublicQuizzes/);
assert.match(api, /generalPublicQuizIds/);
assert.match(api, /Your private programme subscription is not active/);
assert.match(api, /STUDENT_IDLE_SESSION_MS = 14 \* 24 \* 60 \* 60 \* 1000/);
const learnerOnlyStart = api.indexOf('const learnerOnlyActions = new Set([');
const learnerOnlyEnd = api.indexOf(']);', learnerOnlyStart);
assert.ok(learnerOnlyStart >= 0 && learnerOnlyEnd > learnerOnlyStart);
const learnerOnlyActionList = api.slice(learnerOnlyStart, learnerOnlyEnd);
assert.match(learnerOnlyActionList, /'challenge-public','challenge-submit'/,
  'Opening and submitting a Theory Question must require a signed-in student.');
for (const publicChallengeAction of ['challenge-result','challenge-grade-submitted']) {
  assert.doesNotMatch(learnerOnlyActionList, new RegExp("'" + publicChallengeAction + "'"),
    'Token-based result retrieval must remain available without starting a new challenge session.');
}
assert.match(api, /const student=await studentSessionForRequest\(context,request\)/,
  'Theory Question submissions must be associated with the authenticated student.');
assert.match(api, /if\(action\.startsWith\('challenge-'\)[\s\S]*?handleDailyChallengePublic\(context, request, url, action, body\)/);

const studentSession = api.slice(api.indexOf('async function studentSessionForRequest'), api.indexOf('async function studentGroupsFor'));
assert.match(studentSession, /now \+ STUDENT_IDLE_SESSION_MS/);
assert.match(studentSession, /last_seen_at: nowIso, expires_at: nextExpiry/);

assert.match(programmeSchema, /gb_academy_programmes/);
assert.match(programmeSchema, /gb_admin_save_academy_programme_resources/);
assert.match(entitlementSchema, /ALTER COLUMN resource_id TYPE text/);
assert.match(planCompatibilitySchema, /value::text/);


const programmeAccessStart = api.indexOf('function programmeResourceAccessAllowed(');
const programmeAccessEnd = api.indexOf('async function programmeResourceGate(', programmeAccessStart);
assert.ok(programmeAccessStart >= 0 && programmeAccessEnd > programmeAccessStart);
const programmeAccessSource = api.slice(programmeAccessStart, programmeAccessEnd);
const canAccessProgrammeResource = new Function(
  'linkedProgrammeIds', 'programmeRows', 'paidProgrammeIds', 'privateProgrammeAccessIds',
  programmeAccessSource + '\nreturn programmeResourceAccessAllowed(linkedProgrammeIds, programmeRows, paidProgrammeIds, privateProgrammeAccessIds);'
);
const programmeAccessRows = [
  {id:'public-one',status:'published',access_mode:'public'},
  {id:'private-one',status:'published',access_mode:'private'},
  {id:'private-two',status:'published',access_mode:'private'},
  {id:'paid-private',status:'published',access_mode:'private',price_kobo:2500},
  {id:'archived-public',status:'archived',access_mode:'public'}
];
assert.equal(canAccessProgrammeResource(['public-one'],programmeAccessRows,[],[]),true);
assert.equal(canAccessProgrammeResource(['private-one'],programmeAccessRows,[],[]),false);
assert.equal(canAccessProgrammeResource(['public-one','private-one'],programmeAccessRows,[],[]),false);
assert.equal(canAccessProgrammeResource(['public-one','private-one'],programmeAccessRows,[],['private-one']),true);
assert.equal(canAccessProgrammeResource(['private-one','private-two'],programmeAccessRows,[],['private-two']),true);
assert.equal(canAccessProgrammeResource(['paid-private'],programmeAccessRows,[],['paid-private']),false);
assert.equal(canAccessProgrammeResource(['paid-private'],programmeAccessRows,['paid-private'],['paid-private']),true);
assert.equal(canAccessProgrammeResource(['archived-public'],programmeAccessRows,[],[]),false);
assert.equal(canAccessProgrammeResource(['unknown'],programmeAccessRows,[],[]),false);

const programmeGateSource = api.slice(programmeAccessStart,api.indexOf('async function hmacSha512Hex',programmeAccessStart));
assert.match(programmeGateSource,/programmeAndSubjectResourceAccessAllowed\(links, programmes, activeProgrammeIds, subjectAccess, privateProgrammeAccessIds\)/);
assert.match(programmeGateSource,/privateProgrammeLinked/);
assert.match(programmeGateSource,/privateProgrammeAuthorized/);
const quizAccessGate = api.slice(api.indexOf('async function checkStudentQuizAccess'),api.indexOf('const loginFailures'));
assert.match(quizAccessGate,/if \(programmeGate\.privateProgrammeAuthorized\)/);
assert.doesNotMatch(quizAccessGate,/if \(programmeGate\.linked\)/);
assert.match(api,/pool\.access_mode==='private'&&!programmeGate\.privateProgrammeAuthorized/);
assert.match(api,/poolRows\[0\]\.access_mode==='private'&&!programmeGate\.privateProgrammeAuthorized/);

assert.match(api,/const programmeGate = await programmeResourceGate\(context, request, 'assessment', quizId\)/);
assert.ok((api.match(/programmeResourceGate\(context,request,'question_pool'/g)||[]).length>=7);

const studentDashboardApi = api.slice(api.indexOf("if (action === 'student-dashboard' && request.method === 'GET')"),api.indexOf("if (action === 'student-results' && request.method === 'GET')"));
assert.match(studentDashboardApi,/publishedPublicQuizzes/);
assert.match(studentDashboardApi,/privateProgrammeQuizIds/);
assert.match(studentDashboardApi,/filter\(id=>!privateProgrammeQuizIds\.has\(id\)\)/);
assert.match(studentDashboardApi,/excludedPrivateProgrammeQuizIds/);
assert.match(studentDashboardApi,/programmeResourceAccessAllowed\(linkedProgrammeIds,programmeRows,activeProgrammeIdSet,privateProgrammeAccessSet\)/);

const studentCatalogueApi = api.slice(api.indexOf("if (action === 'student-learning-catalogue' && request.method === 'GET')"),api.indexOf('// Public Daily Challenge endpoints'));
assert.match(studentCatalogueApi,/programmeAndSubjectResourceAccessAllowed\(linked,programmeRows,activeProgrammeIdSet,subjectAccess,privateProgrammeAccessSet\)/);
assert.match(studentCatalogueApi,/libraries:\(libraries\|\|\[\]\)\.map\(library/);
const publicLibraryApi = api.slice(api.indexOf("if (action === 'public-library' && request.method === 'GET')"),api.indexOf("if (action === 'public-pool' && request.method === 'GET')"));
assert.match(publicLibraryApi,/programmeResourceAccessAllowed\(linked,programmeRows,activeProgrammeIdSet,privateProgrammeAccessSet\)/);

const attemptStartApi = api.slice(api.indexOf("if (action === 'attempt-start' && request.method === 'POST')"),api.indexOf("if (action === 'attempt' && request.method === 'POST')"));
const attemptSubmitApi = api.slice(api.indexOf("if (action === 'attempt' && request.method === 'POST')"));
assert.match(attemptStartApi,/studentData\.__gbProgrammeLinkedAtStart=true/);
assert.match(attemptStartApi,/if\(!studentGate\.access\?\.programmeLinked\)/);
assert.match(attemptSubmitApi,/existingAttempt\.student_data\?\.__gbProgrammeLinkedAtStart!==true/);
assert.match(attemptSubmitApi,/if\(!biltzAccess\.challenge&&existingAttempt\.student_data\?\.__gbProgrammeLinkedAtStart!==true\)/);
assert.match(api,/attempts\[0\]\.student_data\?\.__gbProgrammeLinkedAtStart!==true/);

assert.equal((app.match(/async function loadAcademyAdminData\(silent=false\)/g)||[]).length,1);
assert.match(app,/Gifted Brainz Academy render failure/);
assert.match(app,/Academy could not be displayed/);
assert.match(app,/Reload Academy/);
assert.match(app,/window\.__gb63EntryMode='admin'/);
assert.match(app,/window\.__gb63EntryMode='student'/);
assert.match(feedback,/window\.__gb63EntryMode==='admin'/);
assert.match(feedback,/window\.__gb63EntryMode==='student'/);

const academyModalSource = app.slice(app.indexOf('function academyModalHtml()'),app.indexOf('function academySaveModal()'));
const subjectModalSource = academyModalSource.slice(academyModalSource.indexOf("}else if(m.type==='course'){"),academyModalSource.indexOf("}else if(m.type==='module'){"));
assert.match(academyModalSource,/Public · Listed in Academy catalogue/);
assert.match(academyModalSource,/Private · Shared by link only/);
assert.match(academyModalSource,/Price \(NGN, optional\)/);
assert.match(academyModalSource,/Price is independent of visibility/);
assert.match(academyModalSource,/Private programme password \(optional\)/);
assert.match(academyModalSource,/Remove the existing programme password/);
assert.match(academyModalSource,/Subscription duration \(days, only when a price is set\)/);
assert.match(academyModalSource,/Gifted Brainz student code/);
assert.match(subjectModalSource,/Subject name/);
assert.doesNotMatch(subjectModalSource,/duration/i);
assert.match(app,/data-programme-resource="assessment"/);
assert.match(app,/data-programme-resource="assignment"/);
assert.match(app,/data-programme-resource="question_pool"/);
assert.match(app,/data-programme-resource="theory_question"/);
assert.doesNotMatch(app,/data-programme-resource="question_bank"/);
assert.match(app,/academyOpenTopicResourceMenu/);
const topicAdminSource = app.slice(app.indexOf('async function academyToggleTopicCompletion'),app.indexOf('function academyOpenModal'));
assert.match(topicAdminSource,/admin-academy-topic-complete/);
assert.doesNotMatch(studentWorkspace,/Completed by administrator/, 'A topic administrator flag must not be presented as this student’s completion.');
assert.match(app,/const orderedModules=\[\.\.\.\(course\.modules\|\|\[\]\)\]/);
assert.match(app,/const nextModuleId=orderedModules\.find\(module=>!module\.is_completed\)/);
assert.match(app,/topicStatus==='next'\?'Up next'/);
assert.match(app,/\?'Up next':'Upcoming'/);
assert.doesNotMatch(studentWorkspace,/Mark topic as completed|Complete this topic/i);

console.log('Gifted Brainz Academy and programme-access regression checks passed.');

