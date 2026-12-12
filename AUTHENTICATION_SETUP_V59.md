# Gifted Brainz Assessment Hub — Student Authentication (main v64.0.0)

## Student sign-in

Students can enter using either:
- Google sign-in. A student who chooses Google continues with the verified Google account and does not need to create or enter a separate Gifted Brainz password.
- Email and password. Students enter the email address and password registered to their Gifted Brainz student account.

## Create an account

The Create Account tab collects full name, email address and a password. The server creates the student record immediately and starts the session. No signup verification code, OTP, confirmation email or resend step is used.

Passwords are hashed server-side through the existing PostgreSQL password-hashing RPC. Raw passwords are not stored in the student record.

## Required server configuration

Keep these values in the EdgeOne server-side environment:
- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY` (or the supported legacy `SUPABASE_SERVICE_ROLE_KEY`)
- `SESSION_SECRET`
- `ADMIN_PASSWORD`
- `GOOGLE_CLIENT_ID` for Google sign-in
- `GROQ_API_KEY` and other existing service values when AI features are enabled

Do not place the Supabase secret, administrator password or session secret in browser files. `RESEND_API_KEY` and `RESEND_FROM_EMAIL` are not required for student signup; retain them only if other email-notification features use them.

## Database

The no-code student signup uses the existing `gb_students`, `gb_student_sessions` tables and `gb_student_password_hash` RPC. No email-verification table or new SQL migration is required for this release.

## Branch and deployment

`main` is the canonical branch. EdgeOne should deploy `main` only. Deploy the static site and `edge-functions/api/index.js` from the same commit. Do not deploy the separate preview or archived feature branches.
