import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('./app.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const packageJson = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

assert.match(app, /function\s+academyProgrammeShareUrl\s*\(/,
  'The Academy must expose a helper to construct a shareable programme URL.');
assert.match(app, /url\.searchParams\.set\('programme',id\)/,
  'The share URL must identify the selected programme.');
assert.match(app, /function\s+academyCopyProgrammeLink\s*\(/,
  'The administrator must be able to copy a programme share link.');
assert.match(app, /academyCopyProgrammeLink\(&quot;'/,
  'Published programme settings must include the Copy share link action.');
assert.match(app, /params\.get\('programme'\)/,
  'The application must recognise a shared programme URL.');
assert.match(app, /state\.portalPage='programme'/,
  'Opening a share URL must route directly to the programme detail page.');
assert.match(app, /state\.portalBrowseMode&&!params\.has\('admin'\)/,
  'Shared programme URLs must open even if the browser has an administrator session.');
assert.match(app, /studentPendingProgrammeId\|\|new URLSearchParams\(location\.search\)\.get\('programme'/,
  'The selected programme must survive sign-in or registration and verification.');
assert.match(app, /Register or sign in/,
  'Programme pages must clearly expose the student registration/sign-in entry.');
assert.doesNotMatch(app, /➡️|⬅️|↗️/,
  'Navigation arrows must use plain arrow symbols rather than emoji presentation.');
assert.match(html, /app\.js\?v=65\.9\.3/,
  'The deployed app bundle cache key must be updated.');
assert.equal(packageJson.version, '65.9.3',
  'The package release version must match the current release.');
assert.match(packageJson.scripts.check, /qa_academy_share_links_v72\.mjs/,
  'The Academy sharing regression test must run as part of npm run check.');

console.log('Academy programme sharing regression checks passed.');
