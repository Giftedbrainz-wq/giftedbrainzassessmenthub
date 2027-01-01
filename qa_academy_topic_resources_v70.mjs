import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const api = read('./edge-functions/api/index.js');
const workspace = read('./student-workspace-v59.js');
const app = read('./app.js');
const html = read('./index.html');
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

const bankReadStart = api.indexOf("if (action === 'student-programme-question-bank' && request.method === 'GET')");
const bankAnswerStart = api.indexOf("if (action === 'student-programme-question-bank-answer' && request.method === 'POST')");
const academyStart = api.indexOf("if (action === 'student-academy' && request.method === 'GET')");
assert.ok(bankReadStart >= 0 && bankAnswerStart > bankReadStart && academyStart > bankAnswerStart);
const bankRead = api.slice(bankReadStart, bankAnswerStart);
const bankAnswer = api.slice(bankAnswerStart, academyStart);

for (const [label, handler] of [['Question Bank read', bankRead], ['Question Bank answer', bankAnswer]]) {
  assert.match(handler, /select=id,course_id,title,status/,
    label + ' must load the selected topic title from the chosen subject.');
  assert.match(handler, /topicTerm=cleanText\(topicRows\[0\]\.title\)/,
    label + ' must derive the question topic filter from the selected Academy topic.');
  assert.match(handler, /topic=ilike\.\*\$\{enc\(topicTerm\)\}\*/,
    label + ' must restrict questions to the selected topic.');
}

assert.match(workspace, /function academyOutlineIcon\(name,size\)/);
assert.match(workspace, /return window\.gb62Icon\?window\.gb62Icon\(name,fontSize\):''/,
  'Academy functional icons must use the shared SVG line-icon renderer.');
assert.match(workspace, /esc\(course\.icon_emoji\|\|'📘'\)/,
  'Administrator-selected subject emoji must remain visible on student subject cards.');
assert.match(workspace, /esc\(course\.icon_emoji\|\|'📘'\)/,
  'The administrator-selected subject emoji must appear on the student programme subject card.');
assert.ok(workspace.includes("if(name==='arrow-right')return '<span class=\"gb-academy-inline-arrow\""), 'Student subject navigation must use its dedicated arrow element.');
assert.ok(workspace.includes('>→</span>'), 'Student subject navigation must use a plain Unicode arrow.');
assert.match(workspace, /esc\(course\.description\|\|'Explore this subject and its learning topics\.'\)/, 'Student subject rows must show their description.');
assert.match(workspace, /topicCount\+' topics · '\+resourceCount\+' resources<\/em>/, 'Student subject rows must show topic and resource counts.');
assert.ok(read('./academy-refinement-v66.css').includes('grid-template-columns:minmax(0,1fr)'), 'Student Academy subjects must use a full-width single-column list.');
assert.match(workspace, /String\(row\.module_id\|\|''\)===String\(topic\.id\)/,
  'Topic resources must stay within their exact topic.');
assert.match(workspace, /filter\(function\(row\)\{return !row\.module_id;\}\)/,
  'Subject-wide resources must remain in the supplementary resources section.');
assert.match(app, /Choose or paste a colourful emoji\. It will appear beside this subject in the student Academy\./);
assert.doesNotMatch(app, /saved as Unicode text/);

assert.match(html, /academy-refinement-v66\.css\?v=65\.9\.2/);
assert.match(html, /app\\.js\\?v=65\\.9\\.19/);
assert.match(html, /student-workspace-v59\.js\?v=65\.9\.11/);
assert.equal(pkg.version, '65.9.19');
console.log('Academy topic-specific Question Bank and selective icon and Unicode-arrow regression checks passed.');
