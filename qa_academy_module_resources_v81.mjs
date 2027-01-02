import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('./app.js');
const api = read('./edge-functions/api/index.js');
const html = read('./index.html');
const css = read('./academy-learning-resources-v81.css');
const migration = read('./supabase/migrations/20261215090000_academy_topic_resource_selection_v82.sql');

assert.match(app, /function academyTopicCard\(topic,index,lessons,assignedResources=\[\]\)/);
assert.match(app, /academyOpenTopicResourceMenu\(&quot;'/);
assert.match(app, />\+ Add Resource<\/button>/);
for (const label of ['Video lessons','Live class links','Documents and learning materials','CBT assessments','Assignments','Question Pools and Theory Questions']) {
  assert.ok(app.includes(label), 'Add Resource menu must include: ' + label);
}
assert.match(app, /academyChooseTopicResource\(kind\)/);
assert.ok(app.includes("const selected=$$('[data-programme-resource]:checked').map("),
  'Resource saving must collect all checked resource inputs with the multi-element selector.');
assert.ok(!app.includes("const selected=$('[data-programme-resource]:checked').map("),
  'Resource saving must never call .map() on the single-element selector.');
assert.match(app, /academyOpenModal\('lesson','',moduleId,kind\)/);
assert.match(app, /resourceKind:resourceKind\|\|'question-practice'/);
for (const type of ['assessment','assignment','question_pool','theory_question']) {
  assert.ok(app.includes('data-programme-resource="'+type+'"'), 'Specific selector missing: '+type);
}
assert.match(app, /idsByQuiz\.has\(String\(row\.id\)\)/);
assert.match(app, /Select assignments from Theory Questions/);
assert.match(app, /Only the items you select will be added to this topic/);
assert.doesNotMatch(app, /data-programme-resource="question_bank"/);
assert.doesNotMatch(app, /Manage general subject resources|Add CBT \/ Question Bank \/ other resources|Import CBTs to this topic|programme-library-migrate/);
assert.match(app, /const assignments=resources\.filter\(r=>r\.resource_type==='assignment'&&r\.assignment\)/);
assert.match(app, /Assignment from Theory Questions/);
assert.match(app, /Open assignment/);
const studentPanel=app.slice(app.indexOf('function studentProgrammeResourcesPanel'),app.indexOf('function studentModuleLearningResources'));
assert.doesNotMatch(studentPanel,/hasBank|Open Question Bank|studentOpenProgrammeQuestionBank/);
assert.match(api,/resource_type==='assignment'/);
assert.match(api,/assignment:r\.resource_type==='assignment'\?\(theoryQuestionMap\.has\(String\(r\.resource_id\)\)/);
assert.match(api,/r\.resource_type!=='assignment'\|\|r\.assignment/);
assert.doesNotMatch(api,/admin-academy-library-migrate/);
assert.ok(migration.includes("v_type NOT IN ('assessment', 'question_pool', 'theory_question', 'assignment')"));
assert.match(migration,/resource_type = 'question_bank'/);
assert.ok(migration.includes("ELSIF v_type = 'assignment'"));
assert.match(migration,/public\.daily_challenges/);
assert.ok(!migration.includes("v_type = 'question_bank'"));
assert.match(api,/modules:modulesWithProgrammeResources/);
assert.match(html,/academy-learning-resources-v81\.css\?v=65\.9\.16/);
assert.ok(html.includes('app.js?v=65.9.18&google-only=1&academy-topic-add-resource=1'));
for (const selector of ['.gb-academy-resource-choice-list','.gb-academy-resource-choice','.gb-academy-add-resource-button','.gb-academy-resource-picker-context']) {
  assert.ok(css.includes(selector), 'Missing style: '+selector);
}
assert.match(app,/function academyFilterProgrammePoolTopics/);
assert.match(app,/id="gbAcPoolSelect"/);
assert.match(app,/data-pool-topic-group/);
assert.match(app,/Only topics belonging to that pool are displayed below/);
assert.match(app,/function academyRefreshLessonFields/);
assert.match(app,/data-academy-type-fields="video"/);
assert.match(app,/data-academy-type-fields="live"/);
assert.match(app,/data-academy-type-fields="resource"/);
assert.match(app,/Live class platform/);
assert.match(app,/Video link \(HTTPS\)/);
assert.match(app,/Duration \(minutes\)/);
assert.match(app,/Upload document or learning material/);
assert.match(app,/External document link \(optional\)/);
assert.match(app,/apiUpload\('admin-academy-media-upload'/);
assert.match(api,/Video lessons require a valid HTTPS link and a duration of at least one minute/);
assert.match(api,/Live classes require a valid HTTPS link and a supported platform/);
assert.match(api,/Documents require a title and a valid HTTPS resource link/);
assert.match(api,/\['WhatsApp','Telegram','Zoom','Google Meet','Other'\]/);
console.log('Academy single Add Resource workflow and selective CBT/assignment linking checks passed.');
