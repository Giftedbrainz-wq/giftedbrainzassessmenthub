# Gifted Brainz Assessment Hub v65.9.12 — CBT sign-in hand-off

## CBT access
- All ordinary CBT links now require an authenticated Gifted Brainz student session, including assessments whose access mode is Public.
- Unauthenticated students receive the Google sign-in screen before the CBT questions and assessment details are returned.
- The original `?quiz=` or `?launch=` route is retained while signing in; successful Google authentication reloads that exact route and opens the intended assessment.
- The sign-in page uses CBT-specific wording and clearly explains the return to the assessment.
- Existing authenticated access checks for private CBTs, paid access, assignments, programme enrolments, scheduled windows and attempt limits remain in place.
- Explicit Brainz Biltz challenge entry keeps its separate participant flow.

## Release
- Application version: `65.9.12`
- Updated browser cache keys for the modified app and authentication gateway.
- Added regression coverage in `qa_cbt_google_signin_handoff_v78.mjs`.
