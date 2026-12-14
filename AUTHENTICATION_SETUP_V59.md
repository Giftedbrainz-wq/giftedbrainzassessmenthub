# Gifted Brainz Assessment Hub — Student Authentication (main v65.9.5)

## Student account options

Students can create or access accounts in either of two ways:

- **Google:** Students select Google on either the Sign In or Create Account tab. Google verifies the email address. If no Gifted Brainz student account exists for that email, the server creates one automatically and starts a student session. If an account already exists, the student signs in to that account. Existing inactive accounts remain blocked until an administrator reactivates them.
- **Email and password:** Students enter their full name, email address and password. The server creates the student record, saves the password hash and starts a student session immediately. No OTP, verification code, confirmation email, Resend configuration or separate activation step is required.

Both registration methods take the student directly to the student dashboard after successful account creation.

## Required EdgeOne environment variables

Keep all values server-side in the EdgeOne environment. Do not put secrets in browser files or commit them to GitHub.

| Variable | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SECRET_KEY` (or supported legacy `SUPABASE_SERVICE_ROLE_KEY`) | Server-side database access |
| `SESSION_SECRET` | Existing server-side session/configuration secret |
| `ADMIN_PASSWORD` | Administrator access |
| `GOOGLE_CLIENT_ID` | Google Identity Services Web OAuth client ID |

`RESEND_API_KEY` and `RESEND_FROM_EMAIL` are used only for password-reset emails and other separately configured notifications. They are not required for student account creation or sign-in.

## Email/password registration flow

1. The student submits their full name, email address and password.
2. The API validates the fields and checks that the email is not already attached to a student account.
3. The password is hashed server-side through the existing PostgreSQL password-hashing RPC; the raw password is never stored.
4. The server inserts an active student account.
5. The server creates a student session and returns the session token.
6. The browser stores the session and opens the student dashboard immediately.

If the email already belongs to an account, the student is directed to sign in or use Forgot password. The backend applies rate limits and rejects duplicate email addresses.

## Google registration and sign-in

Google credentials are verified server-side, including signature, issuer, audience, nonce and verified email. A first-time verified Google email creates an active student account with a generated server-side password hash. An existing account is matched by verified email and signed in to the same student record. Inactive accounts remain blocked until reactivated by an administrator.

## Password recovery

Forgot password is separate from registration. It uses a single-use password-reset link sent using the server-side `RESEND_API_KEY` and `RESEND_FROM_EMAIL`. Password-reset links expire after 30 minutes and completing a reset revokes existing sessions.

## Database and security

Student accounts use the existing `gb_students` and `gb_student_sessions` tables. Passwords are hashed server-side through PostgreSQL. Student sessions store only a hash of the opaque session token. The old `gb_student_email_verifications` table may remain in the database for historical compatibility, but the current application does not read or write it.

## Deployment

`main` is the canonical branch. Deploy the static site and `edge-functions/api/index.js` from the same commit. Never commit API keys, Supabase secrets, admin passwords, or session secrets.
