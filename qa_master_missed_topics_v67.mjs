import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const api = read('./edge-functions/api/index.js');
const app = read('./app.js');

const start = api.indexOf('// Result-token authenticated missed-topic report.');
const end = api.indexOf('// Lightweight access-status polling.', start);
assert.ok(start >= 0 && end > start, 'The protected missed-topic route must exist.');
const route = api.slice(start, end);
assert.match(route, /GB_TOPICS_ONLY_V1:/);
assert.match(route, /topic\|.*missed|Missed topics:/i);
assert.match(route, /Unclassified/);
assert.match(route, /questionsForStoredChoice\([\s\S]*attempt\.student_data[\s\S]*allowLegacySubmitted:true/,
  'AI Review must exclude unselected optional subjects from missed-topic counts.');
assert.doesNotMatch(route, /GROQ_API_KEY|api\.groq\.com|worked mini-examples|Quick practice/,
  'AI Review must not generate lessons, worked examples or recommendations.');

const groupingStart = api.indexOf('function topicWeakAreas(');
const groupingEnd = api.indexOf('\nfunction cbtSchedulePhase', groupingStart);
assert.ok(groupingStart >= 0 && groupingEnd > groupingStart);
const grouping = api.slice(groupingStart, groupingEnd);
assert.match(grouping, /q\.topic\|\|''/);
assert.match(grouping, /Unclassified/);
assert.doesNotMatch(grouping, /General revision/,
  'Missing question-topic metadata must not be guessed.');

assert.match(app, /function gbMissedTopicsListHtml\(/);
assert.match(app, /question\x27\+\(count===1\?\x27\x27:\x27s\x27\)\+\x27 missed/);
assert.match(app, /Review missed topics/);
assert.match(app, /'attempt-ai-review'/, 'AI Review requests must include device binding and private-resource activation metadata.');
assert.doesNotMatch(app, /gbPersonalAiReview|gbLoadPersonalReview|AI Personalised Revision|AI Focus On/,
  'Remove the old AI lesson-generation flow and Focus On language from the student result interface.');

console.log('PASS: AI Review is now a verified missed-topic count report only, with Unclassified fallback and no AI-generated lesson content.');
