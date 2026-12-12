# Gifted Brainz Assessment Hub — Student Authentication (main v65.3.0)

## Student sign-in

Students can enter using either:
- Google sign-in. A student who chooses Google continues with the verified Google account and does not need to create or enter a separate Gifted Brainz password.
- Email and password. Students enter the email address and password registered to their Gifted Brainz student account.

## Create an account

The Create Account tab collects full name, email address and a password. The server creates the student record immediately and starts the session. No signup verification code, OTP, confirmation email or resend step is used.

Passwords are hashed server-side through the existing PostgreSQL password-hashing RPC. Raw passwords are not stored in the student record.

## Forgot password

The student sign-in screen includes a Forgot password? action. A student enters the registered email address and receives a single-use password reset link when an active account matches. The link expires after 30 minutes. Completing a reset revokes the student's existing sessions so the new password is required on every device.

Password reset emails use the existing server-side `RESEND_API_KEY` and `RESEND_FROM_EMAIL` settings. If the email service is not configured, students are asked to contact the administrator. Signup itself never sends an email or verification code.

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

The no-code student signup uses the existing `gb_students`, `gb_student_sessions` tables and `gb_student_password_hash` RPC. Password recovery uses two server-only columns on `gb_students` and the existing `gb_admin_reset_student_password` RPC to update the credential and revoke sessions. Migration `20261212144829_gb_student_password_reset_v64` adds the reset-token hash and expiry fields; it has been applied to the connected Gifted Brainz Supabase project. The old email-verification table is not used by signup. The historical `gb_student_email_verifications` table from v63 may remain in the schema, but the current `main` application does not read or write it.

## Branch and deployment

`main` is the canonical branch. EdgeOne should deploy `main` only. Deploy the static site and `edge-functions/api/index.js` from the same commit. Do not deploy the separate preview or archived feature branches.
