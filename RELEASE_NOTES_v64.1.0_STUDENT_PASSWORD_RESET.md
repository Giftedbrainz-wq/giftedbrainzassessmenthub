# Gifted Brainz Assessment Hub v64.1.0 — student password recovery

## Authentication

- Retains Google sign-in and email/password sign-in.
- Email/password signup creates the student account immediately. Signup does not send a verification code or confirmation email.
- Restores the Forgot password? path for students using email/password accounts.
- Password recovery sends a secure, single-use reset link that expires after 30 minutes.
- Reset tokens are generated randomly; only SHA-256 hashes and expiry times are stored.
- A successful reset updates the password using the existing server-side password hashing RPC and revokes active student sessions.
- Password reset mail uses the server-side Resend configuration. The interface gives the same generic request acknowledgement regardless of whether the email maps to an account.

## Database

- Adds `password_reset_token_hash` and `password_reset_expires_at` to `public.gb_students`.
- The historical `gb_student_email_verifications` table may remain from v63, but current signup does not query it and the old OTP API routes are disabled.
- Adds a partial unique index on non-null token hashes.
- Revokes direct access to the reset-token columns from `anon` and `authenticated`; the EdgeOne server uses the service role.
- Migration `20261212144829_gb_student_password_reset_v64` is applied to the connected Gifted Brainz Supabase project.

## Branch and deployment

- `main` remains the one canonical deployment branch for EdgeOne.
- Deploy the static frontend and `edge-functions/api/index.js` from the same main commit.
- Retain `RESEND_API_KEY` and `RESEND_FROM_EMAIL` for password reset delivery.

## Verification

- JavaScript syntax validation for the app, authentication gateway and EdgeOne API.
- Regression checks for immediate email/password signup, Google sign-in, retired signup verification routes, reset request, expiring token, one-time token consumption, session revocation and student-safe errors.
- Live EdgeOne end-to-end email delivery and reset-link testing remains necessary after the v64.1.0 main deployment.
