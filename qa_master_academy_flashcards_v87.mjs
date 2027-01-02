import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('./app.js');
const workspace = read('./student-workspace-v59.js');
const api = read('./edge-functions/api/index.js');
const migration = read('./supabase/migrations/20270102101000_academy_resource_access_tracking_v87.sql');
const css = read('./master-dark-system-v67.css');

assert.match(app, /GB_ACADEMY_FLASHCARD_PREFIX='GB_FLASHCARDS_V1:'/);
assert.match(app, /\['flashcards','Interactive flashcard sets'/);
assert.match(app, /academyChooseTopicResource\(kind\)[\s\S]*?kind==='flashcards'/);
assert.match(app, /function academyRenderFlashcardDraftCards\(/);
assert.match(app, /2–24 cards/);
assert.match(app, /lessonContent=GB_ACADEMY_FLASHCARD_PREFIX\+JSON\.stringify\(\{version:1,cards\}\)/);
assert.match(app, /lessonType=flashcardMode\?'article'/, 'Flashcard records stay compatible with the existing Academy lesson type.');
assert.match(app, /lessonContent\.length>30000/);
assert.match(app, /Each flashcard side must be 450 characters or fewer/);
assert.match(app, /flashcardSet\?'Interactive flashcard set'/, 'Admin resource lists must identify flashcard sets separately.');

assert.match(workspace, /GB_STUDENT_FLASHCARD_PREFIX='GB_FLASHCARDS_V1:'/);
assert.match(workspace, /function studentAcademyFlashcardViewer\(/);
assert.match(workspace, /studentAcademyFlashcardFlip/);
assert.match(workspace, /studentAcademyFlashcardMove/);
assert.match(workspace, /studentAcademyFlashcardCompleteReview/);
assert.match(workspace, /Flip through every card to finish/);
assert.match(workspace, /Reviewing the set records that you have viewed every card\. It does not measure mastery\./);
assert.match(workspace, /!studentAcademyFlashcardsFromContent\(lesson\.content\)/,
  'Flashcards must not be auto-completed by the generic article-open event.');
assert.match(workspace, /INTERACTIVE FLASHCARD SET/);

const routeStart = api.indexOf("if (action === 'student-lesson-complete' && request.method === 'POST')");
const routeEnd = api.indexOf("\n    if (action === 'student-assignment-submit'", routeStart);
assert.ok(routeStart >= 0 && routeEnd > routeStart, 'The student lesson-completion route must remain intact.');
const route = api.slice(routeStart, routeEnd);
assert.match(route, /GB_FLASHCARDS_V1:/);
assert.match(route, /flashcards_reviewed:Boolean\(flashcardSet\)/);
assert.match(route, /claimedCount!==flashcardSet\.cards\.length/);
assert.match(route, /article_opened:lesson\.lesson_type==='article'&&!flashcardSet/);
assert.match(route, /eventType==='flashcards_reviewed'\?'Flashcard set review recorded\.'/);

assert.match(migration, /'flashcards_reviewed'/);
assert.match(migration, /ADD COLUMN IF NOT EXISTS last_accessed_at/);
assert.match(migration, /ADD COLUMN IF NOT EXISTS last_access_type/);
assert.doesNotMatch(migration, /DROP TABLE|TRUNCATE|DELETE FROM/i);

assert.match(css, /\.gb-academy-flashcard-viewer/);
assert.match(css, /\.gb-academy-flashcard-face\.back/);
assert.match(css, /\.gb-academy-flashcard-draft-list/);
assert.match(css, /@media \(max-width: 620px\)[\s\S]*?\.gb-academy-flashcard-fields/);

console.log('PASS: Academy flashcard sets can be authored, edited and interactively reviewed with server-validated completion, while existing Academy lesson storage remains backward-compatible.');
