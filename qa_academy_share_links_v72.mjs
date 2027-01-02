import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('./app.js', import.meta.url), 'utf8');
const workspace = readFileSync(new URL('./student-workspace-v59.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const packageJson = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

assert.ok(app.includes('function academyProgrammeShortCode(programmeId)'));
assert.ok(app.includes("url.searchParams.set('p',academyProgrammeShortCode(id))"));
assert.ok(app.includes('function academyProgrammeShareUrl(programmeId)'));
assert.ok(app.includes('function academyCopyProgrammeLink(programmeId)'));
assert.ok(app.includes('async function openStudentProgrammeOverview(programmeId)'));
assert.ok(app.includes('params.get(\'p\')'));
assert.ok(app.includes('params.get(\'programme\')'), 'Legacy programme links must remain supported.');
assert.ok(app.includes('state.studentProgrammePreview=true'));
assert.ok(app.includes('await window.studentAccountOpenProgramme(pendingProgrammeId)'));
assert.ok(app.includes("function portalProgrammeCard(programme){") && app.includes('openStudentProgrammeOverview(&quot;'));
assert.ok(app.includes('const studentPreview=Boolean(!studentAuth.token&&state.studentProgrammePreview'));
assert.ok(workspace.includes("var preview=Boolean(!studentAuth.token&&state.studentProgrammePreview&&state.studentPortalPage==='programme')"));
assert.ok(workspace.includes('gb61-preview-sidebar'));
assert.ok(workspace.includes('gb-academy-programme-preview'));
assert.ok(workspace.includes('PROGRAMME DETAILS'));
assert.ok(workspace.includes('Continue with Google'));
assert.ok(workspace.includes('Number(programme.price_kobo||0)>0?[]'),
  'Paid programme subjects must not be shown to guests before the access checks.');
assert.ok(workspace.includes('function studentAccountProgrammePage()'));
assert.ok(html.includes('app.js?v=65.9.18&google-only=1'));
assert.ok(html.includes('student-workspace-v59.js?v=20270102-89'));
assert.ok(html.includes('student-workspace-v59.css?v=65.9.7'));
assert.equal(packageJson.version, '65.9.19');
assert.ok(packageJson.scripts.check.includes('qa_academy_share_links_v72.mjs'));
console.log('Native Student Workspace programme details and compact share-link checks passed.');
