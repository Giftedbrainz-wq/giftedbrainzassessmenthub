import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('./app.js');
const api = read('./edge-functions/api/index.js');
const html = read('./index.html');
const css = read('./academy-flashcards-v89.css');
const migration = read('./supabase/migrations/20270102000000_academy_flashcard_resource_support_v89.sql');
const pkg = JSON.parse(read('./package.json'));

assert.ok(migration.includes('CREATE TABLE IF NOT EXISTS public.gb_flashcard_sets'));
assert.ok(migration.includes('CREATE TABLE IF NOT EXISTS public.gb_flashcards'));
assert.ok(migration.includes('REFERENCES public.gb_flashcard_sets(id) ON DELETE CASCADE'));
assert.ok(migration.includes('ALTER TABLE public.gb_flashcard_sets ENABLE ROW LEVEL SECURITY'));
assert.ok(migration.includes('ALTER TABLE public.gb_flashcards ENABLE ROW LEVEL SECURITY'));
assert.ok(migration.includes('REVOKE ALL ON TABLE public.gb_flashcard_sets FROM PUBLIC, anon, authenticated'));
assert.ok(migration.includes('REVOKE ALL ON TABLE public.gb_flashcards FROM PUBLIC, anon, authenticated'));
assert.ok(migration.includes("'flashcard_set'"));
assert.ok(migration.includes("fs.status = 'approved'"));
assert.ok(migration.includes("lower(trim(fs.subject)) = lower(trim(c.title))"));
assert.ok(migration.includes("lower(trim(fs.topic)) = lower(trim(m.title))"));
assert.ok(migration.includes('gb_admin_save_flashcard_set'));
assert.ok(migration.includes('between 1 and 200 cards') || migration.includes('BETWEEN 1 AND 200'));
assert.ok(migration.includes('GRANT EXECUTE ON FUNCTION public.gb_admin_save_flashcard_set'));
assert.ok(!migration.includes('DELETE FROM public.gb_subscriptions'));
assert.ok(!migration.includes('DELETE FROM public.gb_payments'));

assert.ok(api.includes("admin-academy-flashcard-set-save"));
assert.ok(api.includes("admin-academy-flashcard-set-archive"));
assert.ok(api.includes("gb_admin_save_flashcard_set"));
assert.ok(api.includes("flashcardSetIds"));
assert.ok(api.includes("status=eq.approved"));
assert.ok(api.includes("flashcardsBySet"));
assert.ok(api.includes("flashcardSet:r.resource_type==='flashcard_set'"));
assert.ok(api.includes("resource.resource_type==='flashcard_set'"));

assert.ok(app.includes("['flashcards','Flashcard sets','layers'"));
assert.ok(app.includes("academyOpenModal('programme-resources','',''+moduleId,'flashcard_set')") || app.includes("academyOpenModal('programme-resources','',moduleId,'flashcard_set')"));
assert.ok(app.includes("academyOpenModal(&quot;flashcard-set&quot;"));
assert.ok(app.includes("academyFlashcardRowsFromDom"));
assert.ok(app.includes("academyFlashcardAddCard"));
assert.ok(app.includes("academyFlashcardRemoveCard"));
assert.ok(app.includes("gbAcFlashSubject"));
assert.ok(app.includes("gbAcFlashTopic"));
assert.ok(app.includes("gbAcFlashStatus"));
assert.ok(app.includes("studentAccountOpenFlashcards"));
assert.ok(app.includes("studentAccountFlipFlashcard"));
assert.ok(app.includes("studentAccountMoveFlashcard"));
assert.ok(app.includes("resource_type==='flashcard_set'&&r.flashcardSet"));
assert.ok(app.includes("resource.resource_type==='flashcard_set'"));

assert.ok(app.includes("function academyLessonTypeChange()"));
assert.ok(api.includes("lessonType === 'video' &&"));
assert.ok(api.includes("lessonType === 'live' &&"));
assert.ok(api.includes("lessonType === 'resource' &&"));
assert.ok(app.includes("platform:$('#gbAcPlatform')?.value||''"));
assert.ok(app.includes("item.platform?' · '+esc(item.platform):''"));

assert.ok(css.includes('.gb-academy-flashcard-editor'));
assert.ok(css.includes('.gb-flashcard-study-panel'));
assert.ok(css.includes('.gb-flashcard-face'));
assert.ok(html.includes('academy-flashcards-v89.css?v=89.0.0'));
assert.ok(html.includes('app.js?v=65.9.22&google-only=1&academy-topic-add-resource=1&academy-progress=88&academy-flashcards=89'));
assert.ok(pkg.scripts.check.includes('qa_academy_flashcards_v89.mjs'));
console.log('Academy flashcard resources, approval, student study view and focused lesson forms checks passed.');
