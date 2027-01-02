import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
const css = read('mobile-polish-v77.css');
const student = read('student-workspace-v59.js');
const admin = read('app.js');
const home = read('public-home-v60.js');
const index = read('index.html');

assert.match(student, /function studentWorkspaceMenuToggle\(button\)/, 'Student navigation must have a working menu toggle.');
assert.match(student, /window\.gb62Icon\?window\.gb62Icon\('menu',18\)/, 'Student mobile navigation must use the shared SVG menu icon.');
assert.doesNotMatch(student, /class="gb61-menu-glyph" aria-hidden="true">☰<\/span>/, 'Student navigation must not retain a Unicode menu icon.');
assert.match(student, /gb61StudentNav/, 'Student navigation panel must have a stable target.');
assert.match(student, /studentAccountMenuClose\(\);\s*var allowed=/, 'Selecting a student section must close the menu.');
assert.match(admin, /function toggleAdminNavigation\(button\)/, 'Admin navigation must expose an accessible mobile toggle.');
assert.match(admin, /window\.gb62Icon\?window\.gb62Icon\("menu",18\)/, 'Admin mobile navigation must use the shared SVG menu icon.');
assert.doesNotMatch(admin, /class="hub-hamburger" aria-hidden="true">☰<\/span>/, 'Admin navigation must not retain a Unicode menu icon.');
assert.match(admin, /function closeAdminNavigation\(\)/, 'Admin navigation must expose a reliable close action.');
assert.match(home, /window\.gb62Icon\?window\.gb62Icon\('menu',18\)/, 'Homepage navigation must use the shared SVG menu icon.');
assert.doesNotMatch(home, /\$\{window\.gb62Icon/, 'Homepage icon markup must be evaluated, not rendered as literal template text.');
assert.doesNotMatch(home, /class="gb60-menu-glyph" aria-hidden="true">☰<\/span>/, 'Homepage navigation must not retain a Unicode menu icon.');
assert.match(home, /gb60ToggleHomeMenu/, 'Homepage header menu must be operable.');
assert.match(home, /<b class="gb60-entry-arrow" aria-hidden="true">→<\/b>/, 'Homepage action cards must use a preserved plain Unicode arrow.');
assert.match(css, /\.gb61-sidebar\.gb61-menu-open \.gb61-sidebar-nav\{display:flex!important\}/, 'Student menu panel must open on mobile.');
assert.match(css, /\.gb61-student-shell \.gb-student-resource-grid\{display:grid!important;grid-template-columns:minmax\(0,1fr\)!important/, 'Student Question Pools must use one column on mobile.');
assert.match(css, /\.gb-library-actions \.gb-library-share\{grid-column:1\/-1!important\}/, 'CBT Share action must span the full mobile card width.');
assert.match(css, /\.gb60-home-actions\.is-open\{display:flex!important\}/, 'Homepage menu must reveal its login options.');
assert.match(css, /\.student-landing>\.student-card\{[\s\S]*?max-width:850px!important/, 'Student login card must be constrained to the mobile viewport.');
assert.match(css, /\.app-shell \.sidebar\.open \+ \.hub-menu-scrim/, 'Admin drawer must show a mobile backdrop.');
assert.match(index, /mobile-polish-v77\.css\?v=65\.9\.11/, 'Final mobile stylesheet must be loaded with a fresh cache version.');

console.log('Mobile responsive visual checks passed.');
