import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('./app.js');
const api = read('./edge-functions/api/index.js');
const dark = read('./master-dark-system-v67.css');

const start = app.indexOf('function gbStudentCorrectionState(');
const end = app.indexOf('async function showStudentLeaderboard()', start);
assert.ok(start >= 0 && end > start, 'The dedicated corrections review renderer must exist.');
const review = app.slice(start, end);

assert.match(review, /selectedAnswer===null\|\|row\?\.selectedAnswer===undefined/,
  'A null selected answer must be represented as unanswered.');
assert.match(review, /row\?\.isCorrect===true\?'correct':'incorrect'/);
for (const state of ['correct', 'incorrect', 'unanswered']) {
  assert.ok(review.includes("'" + state + "'"), 'Missing correction state: ' + state);
  assert.ok(review.includes('data-state="'+state+'"') || review.includes("data-state=\"' + state + '\""), 'Missing navigator state styling hook: ' + state);
}
assert.match(review, /aria-label="Question navigator"/);
assert.match(review, /aria-current="step"/);
assert.match(review, /gbStudentCorrectionSelect\(/);
assert.match(review, /gbStudentCorrectionMove\(-1\)/);
assert.match(review, /gbStudentCorrectionMove\(1\)/);
assert.match(review, /studentQuestionPassage\(row\)/, 'Passage content must remain in corrections.');
assert.match(review, /correctionOptionsHtml\(row\)/, 'Selected and correct options must be preserved.');
assert.match(review, /questionStemHtml\(row\.text\)/, 'The original rich question stem and maths rendering must be retained.');
assert.match(review, /hydrateReviewImages\(\$\('#studentOverlay'\),state\.studentQuiz\?\.id\)/,
  'Question images must continue to load through the protected media route.');
assert.match(review, /renderMath\(\$\('#studentOverlay'\)\)/);

const resultStart = api.indexOf("if (action === 'result-access' && request.method === 'GET')");
const resultEnd = api.indexOf("if (action === 'student-", resultStart + 10);
assert.ok(resultStart >= 0 && resultEnd > resultStart, 'The existing result-access route must remain intact.');
const resultRoute = api.slice(resultStart, resultEnd);
assert.match(resultRoute, /selectedAnswer: a \? a\.selected_answer : null/);
assert.match(resultRoute, /image_available:/);
assert.match(resultRoute, /passage: passage \? \{ title: passage\.title, content: passage\.content \} : null/);

assert.match(dark, /\.gb-correction-nav-item\[data-state="correct"\]/);
assert.match(dark, /\.gb-correction-nav-item\[data-state="incorrect"\]/);
assert.match(dark, /\.gb-correction-nav-item\[data-state="unanswered"\]/);
assert.match(dark, /@media \(max-width: 760px\)[\s\S]*?\.gb-correction-nav-grid/);
assert.match(dark, /\.gb-correction-footer/);

console.log('PASS: navigable CBT corrections include correct, incorrect and unanswered states while preserving passages, images and maths content.');
