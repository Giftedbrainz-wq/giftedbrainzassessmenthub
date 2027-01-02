import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const api = read('./edge-functions/api/index.js');
const app = read('./app.js');
const student = read('./student-workspace-v59.js');
const html = read('./index.html');
const pkg = JSON.parse(read('./package.json'));

// Progress is calculated from the authenticated student's own submitted records.
assert.ok(api.includes("student_id=eq.${enc(student.id)}&status=eq.submitted&quiz_id=in.("));
assert.ok(api.includes("student_id=eq.${enc(student.id)}&challenge_id=in.("));
assert.ok(api.includes('const submittedAssessmentIds = new Set'));
assert.ok(api.includes('const submittedTheoryQuestionIds = new Set'));

// Administrator-level topic completion is retained as metadata but is not used
// as the student's personal completion result.
assert.ok(api.includes('adminIsCompleted:Boolean(module.is_completed)'));
assert.ok(api.includes('adminCompletedAt:module.completed_at||null'));
assert.ok(api.includes('adminCompletedBy:module.completed_by||null'));
assert.ok(api.includes('is_completed:studentCompleted'));
assert.ok(api.includes('studentCompleted,'));
assert.ok(api.includes('studentCompleted=trackedResources>0&&completedResources===trackedResources&&untrackedResourceCount===0'));
assert.ok(api.includes("resource.resource_type==='question_pool'||resource.resource_type==='question_bank'"));
assert.ok(api.includes('studentProgressPercent:totalLearningActivities?Math.round(completedResources/totalLearningActivities*100):0'));
assert.ok(api.includes("currentStudyingTopic:topicSummary(currentModule)"));
assert.ok(api.includes("upNextTopic:topicSummary(nextModule)"));
assert.ok(api.includes("&order=created_at.asc"));

// Videos/documents use completion after resource access. Live classes record
// link access only and cannot be represented as attendance.
assert.ok(api.includes("const liveLink = lessonRows[0].lesson_type === 'live'"));
assert.ok(api.includes("const nextStatus = liveLink && prior?.status !== 'completed' ? 'in_progress' : 'completed'"));
assert.ok(api.includes('accessOnly: liveLink'));
assert.ok(app.includes('async function studentRecordAcademyResourceAccess(lessonId,targetUrl,event)'));
assert.ok(app.includes("if(event&&typeof event.preventDefault==='function')event.preventDefault()"));
assert.ok(app.includes("window.open('about:blank','_blank')"));
assert.ok(app.includes('resourceWindow.location.href=targetUrl'));
assert.ok(app.includes("api('student-lesson-complete',{method:'POST',body:{lessonId,accessOnly:true}})"));
assert.ok(app.includes('This does not record attendance.'));
assert.ok(app.includes('studentRecordAcademyResourceAccess(&quot;'));

// Student views provide a programme/subject sequence and direct continuation.
assert.ok(student.includes('CURRENT STUDYING'));
assert.ok(student.includes('UP NEXT'));
assert.ok(student.includes('function studentAccountContinueLearning(courseId,topicId)'));
assert.ok(student.includes('studentAccountContinueLearning('));
assert.ok(student.includes('YOUR TOPIC PROGRESS'));
assert.ok(student.includes('Question Bank and Question Pool activity is not yet included'));
assert.ok(student.includes('studentCompleted===true'));
assert.ok(!student.includes('Completed by administrator'));
assert.ok(!app.includes('Completed by administrator'));

// The new styles and refreshed bundle keys are loaded in the app shell.
assert.ok(html.includes('academy-progress-v88.css?v=88.0.0'));
assert.ok(html.includes('app.js?v=65.9.22'));
assert.ok(html.includes('student-workspace-v59.js?v=65.9.16'));
assert.equal(pkg.version, '65.9.19');

console.log('Academy student-specific topic progress, sequencing, resource access and live-link safeguards passed.');
