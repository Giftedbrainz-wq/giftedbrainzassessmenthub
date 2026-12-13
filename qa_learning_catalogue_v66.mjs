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
const accessEnd = api.indexOf('\\n}', accessStart) + 2;
assert.ok(accessStart >= 0 && accessEnd > accessStart,
  'The shared programme-access helper must exist.');
const accessSource = api.slice(accessStart, accessEnd);
const programmeResourceAccessAllowed = new Function(
  accessSource + '; return programmeResourceAccessAllowed;'
)();

const privateProgramme = { id: 'utme-premium', status: 'published', access_mode: 'private' };
const publicProgramme = { id: 'open-programme', status: 'published', access_mode: 'public' };
const programmeRows = [privateProgramme, publicProgramme];

assert.equal(programmeResourceAccessAllowed(
  ['utme-premium'], programmeRows, new Set()
), false, 'An unentitled learner must not see a private-programme resource.');
assert.equal(programmeResourceAccessAllowed(
  ['utme-premium'], programmeRows, new Set(['utme-premium'])
), true, 'A Set containing the active private entitlement must grant access.');
assert.equal(programmeResourceAccessAllowed(
  ['utme-premium'], programmeRows, ['utme-premium']
), true, 'Array-based entitlement callers must continue to work.');
assert.equal(programmeResourceAccessAllowed(
  ['open-programme'], programmeRows, new Set()
), true, 'A public-programme resource must remain available without a subscription.');
assert.equal(programmeResourceAccessAllowed(
  ['utme-premium', 'open-programme'], programmeRows, new Set(['open-programme'])
), false, 'A public link must not bypass a linked private programme.');
assert.equal(programmeResourceAccessAllowed(
  ['utme-premium', 'open-programme'], programmeRows, new Set(['utme-premium'])
), true, 'An active private subscription must grant access.');
assert.equal(programmeResourceAccessAllowed(
  [], programmeRows, new Set()
), false, 'Unlinked resources must continue to be handled by the caller.');

console.log('Question Pool catalogue and programme-access regression checks passed.');
