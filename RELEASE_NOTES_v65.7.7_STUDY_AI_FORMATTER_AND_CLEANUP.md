# Gifted Brainz Assessment Hub v65.7.7 — Study Mode Ask AI formatter fix + repo cleanup

## Bug fix

- `study-ai-format-v51.6.js` ("Gifted Brainz | Safe, structured AI explanation
  formatter") was present in the repository and referenced by `app.js` via
  `window.GiftedStudyAiFormat`, but was never loaded by `index.html`. Since the
  file added it as a standalone upload and no `<script>` tag was ever added for
  it, `window.GiftedStudyAiFormat` was always `undefined` at runtime.
- Effect: every "Ask AI" response in CBT Study Mode and the Question Pool
  silently used `poolStudyAiAnswerHtml`'s degraded fallback — plain escaped
  text with `**` stripped — instead of the structured Markdown/KaTeX rendering
  the formatter provides. No errors were thrown, so this was not visible in
  testing or logs.
- Fix: added `<script defer src="study-ai-format-v51.6.js?v=65.7.7"></script>`
  to `index.html` (loaded alongside the other v51.x utility scripts, before
  `app.js`), and added `study-ai-format-v51.6.js` to the `npm run check`
  syntax-check chain.

## Repository cleanup

Removed files that were no longer referenced by `index.html`, `app.js`, or any
currently active script, and were superseded by later versions:

- `academy-portal.js` / `academy-portal.css` — the original Academy student
  portal, superseded by the Academy views now built into `app.js` and
  `student-workspace-v59.js`. Still referenced only by the retired
  `qa_auth_v51_19.mjs` / `qa_student_errors_v51_20.mjs` test files (also
  removed below).
- `appearance-v51.18.css` — superseded by `appearance-v60.css`.
- `global-feedback-v62.js` — superseded by `global-feedback-v63.js`, which
  `index.html` actually loads.
- `qa_auth_v51_19.mjs`, `qa_student_errors_v51_20.mjs`,
  `qa_english_passages_v51_15_2.cjs`, `qa_english_passages_v51_15_3.cjs` —
  retired regression scripts superseded by `qa_student_auth_v64.mjs`,
  `qa_student_errors_v64.mjs`, and the passage checks in `qa_ux_v51_15_6.cjs`.
  None of these were wired into any `npm run` script.

No currently-loaded behaviour depended on any of the removed files;
`academy-portal.js`'s historical database/auth-client logic has no
unique effect since it is superseded by live code paths.

## Regression checks

- Added an assertion in `qa_student_errors_v64.mjs` that `index.html` loads
  `study-ai-format-v51.6.js` and that `app.js` still calls
  `window.GiftedStudyAiFormat`, so this cannot silently regress again.
- Updated the hardcoded `packageJson.version` expectation in
  `qa_student_errors_v64.mjs` to `65.7.7`.
- `npm run check`, `test:auth`, `test:errors`, `test:smoke`, and `test:ux` all
  pass after the change.

## Database

- No schema or migration changes in this release.

## Not changed (flagged for a decision)

- Supabase lint reports 57 `public` tables with RLS enabled and no policies
  (`rls_enabled_no_policy`). All current table access goes through
  `edge-functions/api/index.js` using the service role key, which bypasses
  RLS, so this is not currently blocking any feature. It's worth adding
  explicit policies as defense-in-depth, but doing so table-by-table needs a
  decision on intended access per table, so it was left for a follow-up pass
  rather than guessed at here.
