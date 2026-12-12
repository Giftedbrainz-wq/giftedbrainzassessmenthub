import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const html = read('./index.html');
const app = read('./app.js');
const portal = read('./academy-portal.js');
const packageJson = JSON.parse(read('./package.json'));

assert.doesNotMatch(html, /EdgeOne|deployment/i, 'Student startup page does not expose hosting/deployment instructions');
assert.match(html, /Please contact the administrator for assistance/i, 'Startup failure directs students to the administrator');
assert.match(html, /window\.location\.reload\(\)/, 'Startup failure offers a safe retry');
assert.match(html, /gbAcademyScript/, 'A failed student portal bundle is detected');
assert.match(html, /gbAppScript/, 'A failed application bundle is detected');
assert.match(html, /20000/, 'A startup watchdog catches a page that never completes booting');
assert.match(html, /showRuntimeError/, 'Runtime errors after startup are handled');
assert.match(html, /Please contact the administrator for assistance/i, 'Runtime error message asks students to contact the administrator');

assert.match(app, /GB_STUDENT_SUPPORT_MESSAGE/, 'A shared support message exists for students');
assert.match(app, /function gbStudentSafeError\(error\)/, 'Server/API errors are normalised for student views');
assert.match(app, /throw gbStudentSafeError\(e\)/, 'Network failures use the student-safe message');
assert.match(app, /throw gbStudentSafeError\(lastError\)/, 'HTTP/API failures use the student-safe message');
assert.match(app, /function gbStudentSafeToastText\(value\)/, 'Student error toasts are normalised');
assert.match(app, /Please contact the administrator for assistance/i, 'Student-facing errors name the administrator as the support contact');

assert.match(portal, /STUDENT_SUPPORT_ERROR/, 'Student authentication has a shared support message');
assert.match(portal, /kind==='success'\?text:STUDENT_SUPPORT_ERROR/, 'Authentication error banners are sanitised while success notices remain intact');
assert.match(portal, /kind==='success'\?msg:STUDENT_SUPPORT_ERROR/, 'Initial authentication errors are sanitised while success notices remain intact');

assert.equal(packageJson.version, '51.20.0', 'Release version is updated');
assert.match(html, /app\.js\?v=51\.20\.0/, 'Main application bundle cache is invalidated');
assert.match(html, /academy-portal\.js\?v=51\.20\.0/, 'Student portal bundle cache is invalidated');

for (const [name, source] of [['app.js', app], ['academy-portal.js', portal]]) {
  assert.doesNotThrow(() => new Function(source), name + ' parses without a syntax error');
}

console.log('Student-safe error handling checks passed.');
