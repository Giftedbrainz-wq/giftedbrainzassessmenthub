import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const api = readFileSync(new URL('./edge-functions/api/index.js', import.meta.url), 'utf8');
const start = api.indexOf("if (action === 'student-learning-catalogue' && request.method === 'GET')");
const end = api.indexOf('// Public Daily Challenge endpoints', start);
assert.ok(start >= 0 && end > start, 'The student learning catalogue handler must exist.');
const handler = api.slice(start, end);

assert.match(handler, /const publishedQuizIds=\[\.\.\.publishedLibraryQuizIds\]/,
  'Only published library quizzes should be checked for programme links.');
assert.match(handler, /for\(let offset=0;offset<publishedQuizIds\.length;offset\+=100\)/,
  'Programme-resource lookups must be split into batches of at most 100 IDs.');
assert.match(handler, /const chunk=publishedQuizIds\.slice\(offset,offset\+100\)/,
  'Each programme-resource lookup must use the current 100-ID chunk.');
assert.match(handler, /resource_id=in\.\('\+chunk\.map\(enc\)\.join\(','\)\+'\)/,
  'The PostgREST IN filter must use only the bounded chunk.');
assert.match(handler, /libraryProgrammeLinks\.push\(\.\.\.\(rows\|\|\[\]\)\)/,
  'All batch results must be combined before programme visibility is calculated.');
assert.match(handler, /const visibleLibraryQuizIds=new Set\(libraryQuizIds\.filter/,
  'The published and programme-access visibility filter must remain in place.');


const accessStart = api.indexOf('function programmeResourceAccessAllowed(');
const accessEnd = api.indexOf('\n}', accessStart) + 2;
assert.ok(accessStart >= 0 && accessEnd > accessStart,
  'The shared programme-access helper must exist.');
const accessSource = api.slice(accessStart, accessEnd);
const programmeResourceAccessAllowed = new Function(
  accessSource + '; return programmeResourceAccessAllowed;'
)();

const privateFreeProgramme = { id: 'private-free', status: 'published', access_mode: 'private', price_kobo: 0 };
const privatePaidProgramme = { id: 'private-paid', status: 'published', access_mode: 'private', price_kobo: 250000 };
const publicProgramme = { id: 'open-programme', status: 'published', access_mode: 'public', price_kobo: 0 };
const paidPublicProgramme = { id: 'paid-public', status: 'published', access_mode: 'public', price_kobo: 75000 };
const programmeRows = [privateFreeProgramme, privatePaidProgramme, publicProgramme, paidPublicProgramme];

assert.equal(programmeResourceAccessAllowed(
  ['private-free'], programmeRows, new Set(), new Set()
), false, 'A private free programme still requires its student-specific access grant.');
assert.equal(programmeResourceAccessAllowed(
  ['private-free'], programmeRows, new Set(), new Set(['private-free'])
), true, 'A private free programme must open with its verified private access grant and no payment.');
assert.equal(programmeResourceAccessAllowed(
  ['private-paid'], programmeRows, new Set(), new Set(['private-paid'])
), false, 'A private paid programme requires both private access and an active paid entitlement.');
assert.equal(programmeResourceAccessAllowed(
  ['private-paid'], programmeRows, new Set(['private-paid']), new Set(['private-paid'])
), true, 'A private paid programme opens when both access checks pass.');
assert.equal(programmeResourceAccessAllowed(
  ['private-paid'], programmeRows, ['private-paid'], ['private-paid']
), true, 'Array-based entitlement callers must continue to work.');
assert.equal(programmeResourceAccessAllowed(
  ['open-programme'], programmeRows, new Set(), new Set()
), true, 'A public free programme remains available without a subscription.');
assert.equal(programmeResourceAccessAllowed(
  ['paid-public'], programmeRows, new Set(), new Set()
), false, 'A public programme with a price still requires payment.');
assert.equal(programmeResourceAccessAllowed(
  ['paid-public'], programmeRows, new Set(['paid-public']), new Set()
), true, 'A public paid programme opens after its paid entitlement is active.');
assert.equal(programmeResourceAccessAllowed(
  ['private-free', 'open-programme'], programmeRows, new Set(), new Set()
), false, 'A public link must not bypass a linked private programme.');
assert.equal(programmeResourceAccessAllowed(
  ['private-free', 'open-programme'], programmeRows, new Set(), new Set(['private-free'])
), true, 'The private grant makes the private-linked resource available.');
assert.equal(programmeResourceAccessAllowed(
  [], programmeRows, new Set(), new Set()
), false, 'Unlinked resources must continue to be handled by the caller.');

assert.match(handler, /privateProgrammeAccessIds/,
  'The student learning catalogue must load explicit private-programme grants.');
assert.match(handler, /programmeAndSubjectResourceAccessAllowed\(linked,programmeRows,activeProgrammeIdSet,subjectAccess,privateProgrammeAccessSet\)/,
  'Pool and library visibility must use both private access and paid entitlements.');

console.log('Question Pool catalogue and programme-access regression checks passed.');
