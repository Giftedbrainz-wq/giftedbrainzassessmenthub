import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const workspace = read('./student-workspace-v59.js');
const app = read('./app.js');
const api = read('./edge-functions/api/index.js');
const feedback = read('./global-feedback-v63.js');
const styles = read('./academy-refinement-v66.css');
const topicMigration = read('./supabase/migrations/20261213145159_academy_topic_resource_assignment.sql');
const html = read('./index.html');

for (const page of [
  'studentAccountProgrammePage',
  'studentAccountSubjectPage',
  'studentAccountTopicPage',
  'studentAccountResourcePage'
]) {
  assert.ok(workspace.includes('function ' + page + '('), page + ' must be a dedicated student page.');
}

for (const stateName of ['programme','subject','topic','resource']) {
  assert.ok(workspace.includes("'" + stateName + "'"), 'Student workspace must route ' + stateName + '.');
  assert.ok(app.includes("'" + stateName + "'"), 'Student portal shell must recognise ' + stateName + '.');
}

const openProgrammeStart = workspace.indexOf('function openStudentAcademyProgramme(');
const openProgrammeEnd = workspace.indexOf('function studentOpenCourseFromAcademy(', openProgrammeStart);
assert.ok(openProgrammeStart >= 0 && openProgrammeEnd > openProgrammeStart);
const openProgramme = workspace.slice(openProgrammeStart, openProgrammeEnd);
assert.ok(openProgramme.includes('studentAccountOpenProgramme(programmeId)'));
assert.ok(!openProgramme.includes('portalGo('), 'Student Open Programme must not redirect to the portal route.');

assert.ok(app.includes('function academyPreviewProgramme(programmeId)'), 'Admin programme preview must exist.');
assert.ok(app.includes('const adminPreview=Boolean(state.academyPreviewMode&&auth.token)'), 'Private programme preview must be limited to administrator preview mode.');
assert.ok(app.includes('window.studentAccountOpenSubject(courseId);return;'), 'Programme subjects must open their dedicated page.');
assert.ok(api.includes("p.access_mode === 'public' || privateProgrammeAccessSet.has(String(p.id))"), 'Private programmes must require a student-specific link or password grant, not a paid subscription.');
assert.ok(api.includes('studentProgrammeAccessGranted(context,student.id,programme)'), 'Private Question Bank access must distinguish private grants from paid entitlements.');

for (const group of ['PROGRAMME SETTINGS','PROGRAMME CONTENT','STUDENT ACCESS','Preview as student']) {
  assert.ok(app.includes(group), 'Administrator Academy toolbar must include ' + group + '.');
}
assert.ok(app.includes('academyOpenTopicResourceMenu'),
  'Each topic must have one Add Resource entry point.');
assert.ok(app.includes('+ Add Resource'),
  'The topic action must be labelled Add Resource.');
assert.doesNotMatch(app, /Add CBT \/ Question Bank|Manage general subject resources|Import CBTs to this topic/,
  'Separate topic add/import/manage resource actions must not remain.');
for (const selector of ['.gb-academy-programme-action-groups','.gb-academy-learning-page','.gb-academy-learning-list','.gb-academy-resource-row']) {
  assert.ok(styles.includes(selector), 'Academy stylesheet must define ' + selector + '.');
}
assert.ok(styles.includes('--gb-brand-gold:#d5aa45'));
assert.ok(styles.includes('@media(max-width:680px)'));
assert.ok(feedback.includes("video:'<rect x="));
assert.ok(feedback.includes("'file-text':'<path d="));
assert.ok(feedback.includes('<span>Loading...</span>'));
assert.ok(feedback.includes('gb62-svg-icon'), 'Shared icon helper must output native emoji spans.');
assert.ok(feedback.includes('var iconPaths={'), 'The monochrome SVG icon map must be removed.');
assert.ok(feedback.includes('gb62-svg-icon'), 'Shared icon helper must output native emoji spans.');
assert.ok(feedback.includes('var iconPaths={'), 'The monochrome SVG icon map must be removed.');
assert.ok(styles.includes('.gb63-compact-indicator.is-visible'));
assert.ok(styles.includes('inset:auto auto auto 50%'));
assert.ok(html.includes('academy-refinement-v66.css?v=65.9.2'));
assert.ok(html.includes('student-workspace-v59.js?v=65.9.16'));
const appCacheVersion = ((html.split('app.js?v=')[1] || '').split('"')[0]).split('&')[0];
assert.ok(/^[0-9]+[.][0-9]+[.][0-9]+$/.test(appCacheVersion), 'The application cache key must contain a semantic version.');


assert.ok(topicMigration.includes('ADD COLUMN IF NOT EXISTS module_id uuid'));
assert.ok(topicMigration.includes('REFERENCES public.gb_academy_modules(id)'));
assert.ok(topicMigration.includes('COALESCE(module_id'));
assert.ok(api.includes('select=programme_id,subject_course_id,module_id,resource_type,resource_id'));
assert.ok(api.includes('libraries:academyLibraries, libraryItems, theoryQuestions, flashcardSets:academyFlashcardSets, flashcards, programmeSubscriptions'));
assert.ok(app.includes('gbAcResourceLibraryFilter'));
assert.ok(app.includes('gbAcAssessmentSearch'));
assert.ok(app.includes('gbAcAssignmentSearch'));
assert.ok(app.includes('gbAcPoolSearch'));
assert.ok(app.includes('data-programme-resource-item="assessment"'));
assert.ok(app.includes('Select assignments from Theory Questions'));
assert.ok(app.includes('data-programme-resource="assignment"'));
assert.ok(app.includes('Only the items you select will be added to this topic'));
assert.ok(app.includes('idsByQuiz.has(String(row.id))'));
assert.ok(!app.includes('data-programme-resource="question_bank"'));
assert.ok(api.includes('moduleId=cleanText(body.moduleId)'));
assert.ok(topicMigration.includes('A selected topic must belong to the selected subject and programme.'));
assert.ok(api.includes("moduleId?String(r.module_id||'')===moduleId:!r.module_id"));
assert.ok(api.includes('The selected topic is not available in this subject.'));
assert.ok(app.includes('{subjectCourseId,moduleId,resourceType:'));
assert.ok(workspace.includes("String(row.module_id||'')===String(topic.id)"));


const programmePageStart = workspace.indexOf('function studentAccountProgrammePage()');
const subjectPageStart = workspace.indexOf('function studentAccountSubjectPage()');
const topicPageStart = workspace.indexOf('function studentAccountTopicPage()');
const resourcePageStart = workspace.indexOf('function studentAccountResourcePage()');
assert.ok(programmePageStart >= 0 && subjectPageStart > programmePageStart);
assert.ok(topicPageStart > subjectPageStart && resourcePageStart > topicPageStart);
const programmePage = workspace.slice(programmePageStart, subjectPageStart);
const subjectPage = workspace.slice(subjectPageStart, topicPageStart);
const topicPage = workspace.slice(topicPageStart, resourcePageStart);
assert.match(programmePage, /PROGRAMME DASHBOARD/);
assert.match(programmePage, /Programme subjects/);
assert.match(programmePage, /completedTopics/);
assert.match(programmePage, /CURRENT STUDYING/);
assert.match(programmePage, /UP NEXT/);
assert.match(programmePage, /studentAccountContinueLearning/);
assert.doesNotMatch(programmePage, /studentAccountOpenTopic/,
  'Programme dashboard must not render the detailed topic list; that stays on the subject page.');
assert.match(subjectPage, /gb-academy-learning-subject-intro/);
assert.match(subjectPage, /YOUR PROGRESS/);
assert.match(subjectPage, /TOPIC SEQUENCE/);
assert.match(subjectPage, /studentAccountOpenTopic/);
assert.doesNotMatch(subjectPage, /course\.description|topic\.description|resource\(s\)|topic\(s\)/i,
  'Subject page should focus on topic selection rather than descriptions and resource counts.');
assert.match(topicPage, /studentAccountOpenAcademyResource/);
assert.match(topicPage, /studentAccountOpenAssessment/);
assert.match(topicPage, /studentAccountOpenPool/);
assert.doesNotMatch(topicPage, /LEARNING RESOURCES|itemCount/,
  'Topic page should show its resource list without an extra heading/count panel.');

assert.ok(app.includes("window.gb62Icon(icon,17)"), 'Administrator topic resources must use native emoji icons.');
assert.ok(app.includes("window.gb62Icon('file-text',18)"), 'Assignments must use the shared native emoji icon family.');
assert.ok(app.includes("window.gb62Icon('user',18)"), 'Student rows must use the shared native emoji icon family.');
assert.ok(app.includes("window.gb62Icon('clipboard',18)"), 'Submission rows must use the shared native emoji icon family.');
assert.ok(app.includes('gb-portal-home-error'));
assert.ok(!app.includes('gb63-loader-screen'), 'The homepage error fallback must not use the old oversized loader.');
assert.ok(!workspace.includes('gb63-loader-screen'), 'The student workspace must not use the old oversized loader.');
assert.ok(styles.includes('.gb-portal-nav button.active'));
assert.ok(styles.includes('.app-shell .nav button.active'), 'Administrator sidebar active state must use Gifted Brainz gold.');
assert.ok(styles.includes('.gb57-tabs button.active'), 'Reporting tabs must use Gifted Brainz gold.');
assert.ok(styles.includes('.gb63-admin-tab-icon'), 'Administrator tab emoji icons must retain the gold-accent container.');
assert.ok(styles.includes('.btn.btn-primary'));
assert.ok(styles.includes('.gb-academy-topic-complete'));
assert.ok(styles.includes('font:600 16px/1.4'));
assert.ok(styles.includes('font-size:15px!important'));
const fullPageLoader = feedback.slice(feedback.indexOf('function isFullPageOperation'), feedback.indexOf('function isCompactOperation'));
assert.doesNotMatch(fullPageLoader, /'student-dashboard'|'public-library'|'public-pool'/,
  'Routes with their own in-page spinner should not start a second global loading overlay.');

console.log('Academy hierarchy, preview, branding and loading regression checks passed.');
