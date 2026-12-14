# Gifted Brainz Assessment Hub — Google-only Student Authentication

## Student Login

The Student Portal has one authentication option: **Continue with Google**. There is no separate Create Account tab, email/password form, OTP, verification code, confirmation email, or password-reset process.

When a person selects Continue with Google:

- Google verifies the identity and email address.
- If the verified email already belongs to an active Gifted Brainz student, the person is signed in to that existing student record.
- If no student record exists for the verified email, Gifted Brainz automatically creates an active student record and starts a student session.
- The first-time student proceeds directly to the student dashboard.
- Inactive student accounts remain blocked until an administrator reactivates them.

The Google credential is verified server-side, including signature, issuer, audience, nonce, and verified email. Student records are matched by verified email to prevent duplicate accounts for returning students.

## Required EdgeOne environment variables

Keep values server-side in the EdgeOne environment. Do not put secrets in browser files or commit them to GitHub.

| Variable | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SECRET_KEY` (or supported legacy `SUPABASE_SERVICE_ROLE_KEY`) | Server-side database access |
| `SESSION_SECRET` | Existing server-side session/configuration secret |
| `ADMIN_PASSWORD` | Administrator access |
| `GOOGLE_CLIENT_ID` | Google Identity Services Web OAuth client ID |

Email delivery credentials are not required for student registration or sign-in.

## Account and session handling

Student records use the existing `gb_students` table and sessions use `gb_student_sessions`. Google account creation generates a server-side password hash for database/schema compatibility; students do not create or use a separate Gifted Brainz password. Session tokens are opaque and only their hashes are stored in the database.

The old email-verification table and existing password columns may remain in the database for historical compatibility. The active student authentication flow does not use them.

## Deployment

`main` is the canonical branch. Deploy the static site and `edge-functions/api/index.js` from the same commit. Never commit API keys, Supabase secrets, admin passwords, or session secrets.
