import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const html = read('./index.html');
const css = read('./master-dark-system-v67.css');
const app = read('./app.js');
const student = read('./student-workspace-v59.js');

assert.match(html, /<link rel="stylesheet" href="master-dark-system-v67\.css\?v=67\.0\.0" \/>/,
  'The unified dark system must be loaded by the main app.');
assert.ok(html.indexOf('master-dark-system-v67.css') > html.indexOf('cbt-library-topic-assignment-v83.css'),
  'The master design system must load after feature-specific styles.');
assert.match(html, /<meta name="theme-color" content="#080D15" \/>/,
  'Browser chrome should match the dark application surface.');

for (const token of [
  '--gb-dark-bg:', '--gb-dark-panel:', '--gb-dark-panel-raised:',
  '--gb-dark-border:', '--gb-dark-text:', '--gb-dark-muted:',
  '--gb-dark-gold:', '--gb-dark-blue:', '--gb-dark-green:', '--gb-dark-purple:'
]) assert.ok(css.includes(token), `Missing design token: ${token}`);

for (const selector of [
  '.app-shell .sidebar', '.app-shell .topbar', '.app-shell .card',
  '.gb61-student-shell', '.gb61-sidebar', '.gb-student-course-card',
  '.cbt-shell', '.student-landing', '.result-card', '.daily-admin',
  '.modal-backdrop', '@media (max-width: 760px)'
]) assert.ok(css.includes(selector), `Missing cross-platform selector: ${selector}`);

assert.match(css, /color-scheme:\s*dark\s*!important/);
assert.match(css, /:focus-visible/);
assert.match(css, /prefers-reduced-motion/);
assert.match(app, /window\.gb62Icon\?window\.gb62Icon\("menu",18\)/,
  'Administrator mobile navigation should use the shared SVG icon.');
assert.match(student, /window\.gb62Icon\?window\.gb62Icon\('menu',18\)/,
  'Student mobile navigation should use the shared SVG icon.');
assert.doesNotMatch(app, /class="hub-hamburger" aria-hidden="true">☰</,
  'Do not leave the Unicode hamburger glyph in admin mobile navigation.');
assert.doesNotMatch(student, /class="gb61-menu-glyph" aria-hidden="true">☰</,
  'Do not leave the Unicode hamburger glyph in student mobile navigation.');

console.log('PASS: unified dark design tokens, global surfaces, mobile states, focus treatment, and SVG navigation icons.');
