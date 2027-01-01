import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('./app.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

assert.equal((app.match(/function portalPage\(\)/g) || []).length, 1,
  'There must be exactly one public portal page router.');
assert.match(app, /app\.innerHTML=portalPage\(\);/,
  'The main render path must call the defined portal page router.');

const router = app.match(/function portalPage\(\)\s*\{[\s\S]*?\n\}/);
assert.ok(router, 'The portal page router must be present in app.js.');

const renderRoute = page => new Function(
  'state',
  'portalHome',
  'portalAcademy',
  'portalProgrammeDetail',
  'portalCourseDetail',
  'portalAssessmentCentre',
  router[0] + '; return portalPage();'
)(
  { portalPage: page },
  () => 'home',
  () => 'academy',
  () => 'programme',
  () => 'course',
  () => 'assessments'
);

assert.equal(renderRoute('home'), 'home');
assert.equal(renderRoute('academy'), 'academy');
assert.equal(renderRoute('programme'), 'programme',
  'Shared programme links must render the programme detail instead of crashing.');
assert.equal(renderRoute('course'), 'course');
assert.equal(renderRoute('assessments'), 'assessments');
assert.equal(renderRoute('exam'), 'assessments');
assert.equal(renderRoute('subject'), 'assessments');
assert.equal(renderRoute('unknown-route'), 'home',
  'Unknown portal routes must fall back safely instead of throwing ReferenceError.');
assert.equal(renderRoute(''), 'home');

assert.ok(app.includes('function portalAssessmentCentre()'));
assert.ok(app.includes('function portalMenuToggle()'));
assert.ok(app.includes('function portalMenuClose()'));
assert.ok(app.includes('class="gb-portal-menu-toggle"'));
assert.ok(app.includes('id="gbPortalMenuPanel"'));
assert.ok(app.includes('aria-expanded="false"'));
assert.ok(app.includes('aria-label="Open navigation menu"'));
assert.ok(app.includes('onclick="portalMenuToggle()"'));
assert.ok(app.includes('class="gb-portal-nav"'));
assert.ok(app.includes('class="gb-portal-actions"'));
assert.ok(html.includes('portal-v52.css?v=65.9.6'));

assert.match(html, /app\\.js\\?v=65\\.9\\.19/,
  'The repaired app must use a new cache key.');
assert.equal(pkg.version, '65.9.19');
assert.match(pkg.scripts.check, /qa_portal_page_router_v74\.mjs/,
  'The portal router regression test must run in the full verification suite.');

console.log('Portal page router and shared-programme route regression checks passed.');
