# Gifted Brainz Assessment Hub v64.0.0 — mainline consolidation

## Branch consolidation

- Consolidates the v58–v63 homepage, central loading, student workspace, Academy LMS, student management, engagement, intelligence, global feedback, branding and icon work into the single canonical `main` branch.
- EdgeOne deployment target is `main`; the preview branch is no longer the deployment source.
- The existing backup branch is retained as a recovery point.

## Student authentication correction

- Retains Google sign-in and email/password sign-in.
- Google-authenticated learners do not need a separate Gifted Brainz password.
- Email registration now creates a student record immediately after validation and server-side password hashing.
- Removes the six-digit signup code, verification screen, resend-code step and signup confirmation email.
- Retires the old send/resend/verify email-code API actions with HTTP 410 responses; these legacy actions do not send email.
- Uses the existing `gb_students`, `gb_student_sessions` and `gb_student_password_hash` database objects. No verification-table migration is required for this release.

## Student-friendly error handling

- Replaces student-visible hosting and deployment diagnostics with a consistent instruction to contact the administrator.
- Adds startup recovery with a Try again button and a watchdog for an application that does not finish booting.
- Detects failure to load critical application bundles.
- Normalises student API, authentication, Google configuration and error-toast messages while retaining status/payload information needed for application control flow.
- Keeps administrator diagnostics separate from the student interface.

## Loading and application experience

- Retains the central branded loading experience, improved homepage, revised student workspace and current administrator/Academy functions.
- Updates local asset cache versions to v64.0.0.

## Verification

- Main app, auth gateway and API source syntax checks.
- Startup inline script syntax checks.
- Regression assertions for email/password registration without code, Google sign-in, server-side password hashing, retired OTP endpoints, student-safe errors, retry/watchdog behaviour and asset cache versions.
- Live EdgeOne deployment and browser smoke test remain necessary after the main branch is selected and deployed.
