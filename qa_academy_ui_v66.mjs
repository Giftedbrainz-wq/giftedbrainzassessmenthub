import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const workspace = read('./student-workspace-v59.js');
const app = read('./app.js');
const api = read('./edge-functions/api/index.js');
const feedback = read('./global-feedback-v63.js');
const styles = read('./academy-refinement-v66.css');
const html = read('./index.html');

for (const page of [
  'studentAccountProgrammePage',
  'studentAccountSubjectPage',
  'studentAccountTopicPage',
  'studentAccountResourcePage'
]) {
  assert.match(workspace, new RegExp('function\\s+' + page + '\\s*\\('),
    page + ' must be implemented as a dedicated student page.');
}

for (const stateName of ['programme','subject','topic','resource']) {
  assert.match(workspace, new RegExp("'" + stateName + "'"),
    'Student workspace must route the ' + stateName + ' page.');
  assert.match(app, new RegExp("'" + stateName + "'"),
    'Student portal shell must recognise the ' + stateName + ' page.');
}

const openProgrammeStart = workspace.indexOf('function openStudentAcademyProgramme(');
const openProgrammeEnd = workspace.indexOf('function studentOpenCourseFromAcademy(', openProgrammeStart);
assert.ok(openProgrammeStart >= 0 && openProgrammeEnd > openProgrammeStart);
const openProgramme = workspace.slice(openProgrammeStart, openProgrammeEnd);
assert.match(openProgramme, /studentAccountOpenProgramme\\(programmeId\\)/);
assert.doesNotMatch(openProgramme, /portalGo\\(/,
  'Student Open Programme must not redirect to the public/admin portal route.');

assert.match(app, /function academyPreviewProgramme\\(programmeId\\)/,
  'Administrators must have a student-facing programme preview entry point.');
assert.match(app, /const adminPreview=Boolean\\(state\\.academyPreviewMode&&auth\\.token\\)/,
  'Private programme preview must be explicitly limited to authenticated administrator preview mode.');
assert.match(app, /if\\(course\\.portal_programme_id&&window\\.studentAccountOpenSubject\\)/,
  'Opening a programme subject must use the dedicated subject page.');
assert.match(api, /p\\.access_mode === 'public' \\|\\| activeProgrammeIds\\.includes\\(String\\(p\\.id\\)\\)/,
  'Private programme visibility must remain restricted to entitled students.');
assert.match(api, /programme\\.access_mode==='private'&&!\\(await studentHasEntitlement\\(context,student\\.id,'programme',programme\\.id\\)\\)/,
  'Private programme Question Bank access must still require an active entitlement.');

for (const group of ['PROGRAMME SETTINGS','LEARNING CONTENT','STUDENT ACCESS','Preview as student']) {
  assert.ok(app.includes(group), 'Administrator Academy toolbar must include ' + group + '.');
}
for (const selector of ['.gb-academy-programme-action-groups','.gb-academy-learning-page','.gb-academy-learning-list','.gb-academy-resource-row']) {
  assert.ok(styles.includes(selector), 'Academy refinement stylesheet must define ' + selector + '.');
}
assert.match(styles, /--gb-brand-gold:#d5aa45/);
assert.match(styles, /@media\\(max-width:680px\\)/);
assert.match(feedback, /video:'<rect/);
assert.match(feedback, /'file-text':'<path/);
assert.match(feedback, /<span>Loading\\.\\.\\.<\\/span>/);
assert.match(styles, /gb63-compact-indicator[\\s\\S]*?inset:auto auto auto 50%/);
assert.match(html, /academy-refinement-v66\\.css\\?v=65\\.8\\.0/);
assert.match(html, /student-workspace-v59\\.js\\?v=65\\.8\\.0/);
assert.match(html, /app\\.js\\?v=65\\.8\\.0/);

console.log('Academy hierarchy, preview, branding and loading regression checks passed.');
