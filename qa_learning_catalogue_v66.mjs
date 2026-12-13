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

console.log('Question Pool catalogue request-size regression checks passed.');
