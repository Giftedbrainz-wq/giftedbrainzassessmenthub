import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const workspace = readFileSync(new URL('./student-workspace-v59.js', import.meta.url), 'utf8');

const academyHandlers = [
  ['openStudentAcademyProgramme', 'Open programme / renew programme buttons'],
  ['openStudentAcademyCatalogue', 'Browse / return to Academy programme catalogue buttons'],
  ['studentOpenCourseFromAcademy', 'Legacy Academy course continuation buttons']
];

for (const [name, description] of academyHandlers) {
  assert.match(workspace, new RegExp('function\\s+' + name + '\\s*\\('),
    name + ' must be defined in the student workspace module.');
  assert.match(workspace, new RegExp('window\\.' + name + '\\s*=\\s*' + name + '\\s*;'),
    description + ' must be callable from inline browser event handlers.');
}

assert.match(workspace, /onclick="openStudentAcademyProgramme\\(&quot;/,
  'My Academy programme cards must call the exported programme navigation handler.');
assert.match(workspace, /onclick="openStudentAcademyCatalogue\\(\\)"/,
  'Empty/subscription Academy states must call the exported catalogue navigation handler.');
assert.match(workspace, /onclick="studentOpenCourseFromAcademy\\(&quot;/,
  'Legacy Academy course cards must call the exported course navigation handler.');

console.log('Academy navigation regression checks passed.');
