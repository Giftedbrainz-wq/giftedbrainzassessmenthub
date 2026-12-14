import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('./app.js');
const api = read('./edge-functions/api/index.js');
const css = read('./implementation-v65.8.6.css');
const html = read('./index.html');
const migration = read('./supabase/migrations/20261213172935_academy_student_subject_allowlist_v69.sql');

assert.ok(api.includes('async function studentAcademySubjectAccess(context, studentId)'));
assert.ok(api.includes('if (!studentAcademySubjectAllowed(subjectAccess, course.id)) return false'));
const gateStart=api.indexOf('async function programmeResourceGate(');
const gateEnd=api.indexOf('async function hmacSha512Hex',gateStart);
const resourceGate=api.slice(gateStart,gateEnd);
assert.ok(resourceGate.includes('select=programme_id,subject_course_id'), 'Shared CBT/Question Pool access must inspect subject assignment.');
assert.ok(resourceGate.includes('studentAcademySubjectAccess(context, student.id)'), 'Shared resource access must load the student subject allowlist.');
assert.ok(resourceGate.includes('programmeAndSubjectResourceAccessAllowed(links, programmes, activeProgrammeIds, subjectAccess, privateProgrammeAccessIds)'), 'Shared resources must apply subject restrictions, private grants and paid entitlements together.');
const sharedHelperStart=api.indexOf('function programmeAndSubjectResourceAccessAllowed(');
const sharedHelperEnd=api.indexOf('\n}',sharedHelperStart)+2;
const sharedHelper=api.slice(sharedHelperStart,sharedHelperEnd);
assert.ok(sharedHelper.includes('studentAcademySubjectAllowed(subjectAccess, link?.subject_course_id)'), 'At least one linked subject must be allowed.');
assert.ok(sharedHelper.includes('programmeResourceAccessAllowed(linkedProgrammeIds, programmeRows, paidProgrammeIds, privateProgrammeAccessIds)'), 'Private-programme precedence must remain separate from paid entitlements.');
const accessLogicStart=api.indexOf('function programmeResourceAccessAllowed(');
const accessLogicEnd=api.indexOf('async function programmeResourceGate(',accessLogicStart);
const accessLogic=api.slice(accessLogicStart,accessLogicEnd);
const subjectAllowedStart=api.indexOf('function studentAcademySubjectAllowed(');
const subjectAllowedEnd=api.indexOf('\n}',subjectAllowedStart)+2;
const subjectAllowedLogic=api.slice(subjectAllowedStart,subjectAllowedEnd);
const sharedAccess=new Function(subjectAllowedLogic+';'+accessLogic+';return programmeAndSubjectResourceAccessAllowed;')();
const accessProgrammes=[
 {id:'public-one',status:'published',access_mode:'public'},
 {id:'private-one',status:'published',access_mode:'private'}
];
const publicAndPrivateLinks=[
 {programme_id:'public-one',subject_course_id:'math'},
 {programme_id:'private-one',subject_course_id:'biology'}
];
assert.equal(sharedAccess(publicAndPrivateLinks,accessProgrammes,[],{restricted:true,courseIds:new Set(['math'])},[]),false,
  'A public link must not bypass a linked private programme.');
assert.equal(sharedAccess(publicAndPrivateLinks,accessProgrammes,[],{restricted:true,courseIds:new Set(['math'])},['private-one']),true,
  'A private free programme may grant access through its private student grant.');
assert.equal(sharedAccess([{programme_id:'private-one',subject_course_id:'biology'}],accessProgrammes,[],{restricted:true,courseIds:new Set(['math'])},['private-one']),false,
  'The student subject allowlist must still restrict a private-programme resource.');
assert.equal(sharedAccess(publicAndPrivateLinks,accessProgrammes,[],{restricted:false,courseIds:new Set()},['private-one']),true,
  'A matching private grant should allow a private free programme resource.');

const paidPrivateProgrammes=[
 {id:'private-paid',status:'published',access_mode:'private',price_kobo:50000}
];
assert.equal(sharedAccess([{programme_id:'private-paid',subject_course_id:'math'}],paidPrivateProgrammes,[],{restricted:false,courseIds:new Set()},['private-paid']),false,
  'A private paid programme also requires a paid entitlement.');
assert.equal(sharedAccess([{programme_id:'private-paid',subject_course_id:'math'}],paidPrivateProgrammes,['private-paid'],{restricted:false,courseIds:new Set()},['private-paid']),true,
  'A private paid programme opens when both its private grant and paid entitlement are active.');
const catalogueStart=api.indexOf("if (action === 'student-learning-catalogue'");
const catalogueEnd=api.indexOf('// Public Daily Challenge endpoints',catalogueStart);
const catalogue=api.slice(catalogueStart,catalogueEnd);
assert.ok(catalogue.includes('studentAcademySubjectAccess(context,student.id)'), 'The student resource catalogue must load the allowlist.');
assert.ok(catalogue.includes('select=programme_id,resource_id,subject_course_id'), 'Catalogue links must include their subject.');
assert.ok(catalogue.includes('programmeAndSubjectResourceAccessAllowed(linked,programmeRows,activeProgrammeIdSet,subjectAccess,privateProgrammeAccessSet)'), 'Catalogue resources must apply subject restrictions, private grants and paid entitlements together.');
const bankStart=api.indexOf("if (action === 'student-programme-question-bank'");
const bankEnd=api.indexOf("if (action === 'student-programme-question-bank-answer'",bankStart);
const bank=api.slice(bankStart,bankEnd);
assert.ok(bank.includes('studentAcademySubjectAllowed(subjectAccess,course.id)'), 'Question Bank reads must enforce the subject allowlist.');
assert.ok(bank.includes('studentProgrammeAccessGranted(context,student.id,programme)'), 'Question Bank reads must distinguish private grants from paid programme entitlements.');
const bankAnswerEnd=api.indexOf("if (action === 'student-academy'",bankEnd);
const bankAnswer=api.slice(bankEnd,bankAnswerEnd);
assert.ok(bankAnswer.includes('studentAcademySubjectAllowed(subjectAccess,course.id)'), 'Question Bank answers must enforce the subject allowlist.');
assert.ok(bankAnswer.includes('studentProgrammeAccessGranted(context,student.id,programme)'), 'Question Bank answers must enforce separate private and paid programme access.');

assert.ok(api.includes('admin-student-academy-access-save'));
assert.ok(api.includes('academySubjectRestrictions, academySubjectAllowlist'));
const helperStart=api.indexOf('function studentAcademySubjectAllowed(');
const helperEnd=api.indexOf('\n}',helperStart)+2;
const allowed=new Function(api.slice(helperStart,helperEnd)+'; return studentAcademySubjectAllowed;')();
assert.equal(allowed({restricted:true,courseIds:new Set(['math','english'])},'math'),true);
assert.equal(allowed({restricted:true,courseIds:new Set(['math','english'])},'biology'),false);
assert.equal(allowed({restricted:false,courseIds:new Set()},'biology'),true);

assert.ok(app.includes("openStudentAdminModal('academy-subjects'"));
assert.ok(app.includes("m.type==='academy-subjects'"));
assert.ok(app.includes('async function saveStudentAcademySubjectAccess(studentId)'));
assert.ok(app.includes('function academyBackToProgrammes()'));
const academyStart=app.indexOf('function academyAdminPage(){');
const academyEnd=app.indexOf('async function academyReviewProgrammePayment',academyStart);
assert.ok(academyStart>=0&&academyEnd>academyStart);
assert.doesNotMatch(app.slice(academyStart,academyEnd),/gb-academy-admin-layout/);

assert.equal((app.match(/gb-exam-workspace gb-exam-workspace-v86/g)||[]).length,1);
assert.equal((app.match(/gb-pool-exam gb-exam-workspace-v86/g)||[]).length,2);
assert.ok(css.includes('.gb-exam-workspace-v86 .gb-exam-header'));
assert.ok(css.includes('.gb-exam-workspace-v86.gb-pool-exam .cbt-header'));
assert.ok(css.includes('.gb-academy-programme-page-grid'));
assert.ok(css.includes('.gb-academy-subject-access-group'));
assert.ok(html.includes('app.js?v=65.9.10'));
assert.ok(html.includes('implementation-v65.8.6.css?v=65.8.6'));
assert.ok(migration.includes('gb_academy_student_subject_restrictions'));
assert.ok(migration.includes('gb_admin_set_student_academy_subject_access'));
const packageJson=JSON.parse(readFileSync(new URL('./package.json',import.meta.url),'utf8'));
assert.equal(packageJson.version,'65.9.10');
console.log('Academy subject allowlist, full-page navigation and CBT v86 regression checks passed.');
