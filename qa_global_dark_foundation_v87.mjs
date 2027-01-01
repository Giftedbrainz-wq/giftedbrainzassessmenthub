import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const html = read('./index.html');
const css = read('./global-dark-foundation-v87.css');

const themeImport = 'global-dark-foundation-v87.css?v=87.0.0';
const importIndex = html.indexOf(themeImport);
const finalExistingStyleIndex = html.indexOf('cbt-library-topic-assignment-v83.css?v=65.9.18');

assert.ok(importIndex >= 0, 'The shared dark foundation must be loaded by the app entry point.');
assert.ok(finalExistingStyleIndex >= 0 && importIndex > finalExistingStyleIndex,
  'The shared theme must load after existing feature styles so tokens and common surfaces are consistent.');
assert.match(css, /color-scheme:\s*dark/);
assert.match(css, /--bg:\s*#080d16/);
assert.match(css, /--surface:\s*#101a29/);
assert.match(css, /--text-strong:\s*#f3f6fb/);
assert.match(css, /--gb87-accent-green:\s*#45bd8e/);
assert.match(css, /--gb87-accent-purple:\s*#a58be7/);
assert.match(css, /--gb87-accent-amber:\s*#d9aa4b/);
assert.match(css, /\.app-shell[\s\S]*?background:\s*var\(--bg\)/);
assert.match(css, /\.gb-portal\.gb61-student-shell[\s\S]*?background:\s*var\(--bg\)/);
assert.match(css, /\.gb61-sidebar[\s\S]*?background:\s*#0b1524/);
assert.match(css, /\.cbt-shell[\s\S]*?background:\s*var\(--bg\)/);
assert.match(css, /\.modal-backdrop[\s\S]*?background:\s*rgba\(2, 6, 12, \.78\)/);
assert.match(css, /:where\(a, button, input, select, textarea, \[tabindex\]\):focus-visible/);
assert.match(css, /@media \(max-width: 760px\)/);
assert.match(css, /@media \(max-width: 390px\)/);
assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
assert.doesNotMatch(css, /--bg:\s*#f[0-9a-f]{5}/i, 'The dark foundation must not reset the app background to a light palette.');

console.log('Shared dark design foundation and responsive/accessibility checks passed.');
