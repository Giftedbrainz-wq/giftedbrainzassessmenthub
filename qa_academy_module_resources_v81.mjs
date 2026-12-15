import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('./app.js');
const api = read('./edge-functions/api/index.js');
const html = read('./index.html');
const css = read('./academy-learning-resources-v81.css');

assert.match(app, /function academyTopicCard\(topic,index,lessons,assignedResources=\[\]\)/,
  'The administrator topic card must combine lesson and assigned-resource rows.');
for (const label of ['Live class link','Video lesson','Learning material','CBT assessment','Question Pool','Theory Question','Question Bank']) {
  assert.ok(app.includes(label), 'Module learning resources should include: ' + label);
}
assert.match(app, /Add CBT \/ Question Bank \/ other resources/,
  'The administrator must be able to add assessment resources from the topic itself.');
assert.match(app, /Import CBTs to this topic/,
  'CBT Library import must be available at the topic level.');
assert.match(app, /Manage general subject resources/,
  'Subject-wide resources must remain available without creating a separate programme-level assessment area.');
assert.doesNotMatch(app, /Assign CBTs \/ Question Pools \/ Question Bank/,
  'There must not be a standalone programme-level assignment control for CBT and Question Bank.');
assert.match(app, /selectedTopic\?\.course_id\|\|course\?\.id/,
  'Topic resource manager must inherit the selected topic subject.');
assert.match(app, /selectedTopic\?\.id\|\|''/,
  'Topic resource manager must inherit the selected module ID.');
assert.match(app, /const libraryQuizzes=\(d\.quizzes\|\|\[\]\)\.filter\(q=>q\.status==='published'\)/,
  'The module picker must include published CBTs, not only CBTs already in a library.');

assert.match(app, /function studentModuleLearningResources\(course,module\)/,
  'Student resources must be grouped by the active topic.');
assert.match(app, /studentModuleLearningResources\(course,activeModule\)/,
  'The student course view must display resources for the active module.');
assert.match(app, /studentProgrammeResourcesPanel\(course,assigned,module\.id\)/,
  'Topic-level CBT and Question Bank resources must be rendered in the module resource area.');
assert.match(app, /studentOpenProgrammeQuestionBank\(&quot;'\+escAttr\(course\.id\)\+'&quot;,&quot;'\+escAttr\(moduleId\|\|''\)/,
  'Question Bank launch must preserve the selected topic ID.');
assert.match(app, /studentAnswerProgrammeQuestionBank\(&quot;'\+escAttr\(course\.id\)\+'&quot;,&quot;'\+escAttr\(q\.id\)\+'&quot;,'\+optionIndex\+','\+JSON\.stringify\(String\(moduleId\|\|''\)\)/,
  'Question Bank answers must be checked against the same selected topic.');
assert.match(app, /state\.studentActiveModuleId/,
  'Students must be able to navigate to a topic containing resources but no lesson record.');
assert.match(app, /CBT knowledge check/,
  'A CBT linked to an individual lesson must also appear within Learning Resources.');

assert.match(api, /const modulesWithProgrammeResources=modules\.map\(module=>\(\.\.\.module,programmeResources:subjectResources\.filter\(resource=>String\(resource\.module_id\|\|'\'')===String\(module\.id\)\)\}\)\)/,
  'The student Academy API must attach assigned resource records to each topic.');
assert.match(api, /modules:modulesWithProgrammeResources/,
  'Student Academy responses must return topic-linked resources.');
assert.match(api, /module_id,resource_type,resource_id/,
  'Topic assignment must continue to use the existing module-scoped resource links.');

assert.match(html, /academy-learning-resources-v81\.css/,
  'The new module resource styles must be loaded.');
assert.match(html, /academy-learning-resources=1/,
  'The updated application bundle must have a fresh cache key.');
for (const selector of ['.gb-academy-topic-resource-actions','.gb-module-learning-resources','.gb-learning-module-select','.gb-learning-linked-quiz']) {
  assert.ok(css.includes(selector), 'Responsive module resource styling missing: ' + selector);
}
console.log('Academy module Learning Resources integration checks passed.');
