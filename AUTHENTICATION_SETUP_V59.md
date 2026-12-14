# Gifted Brainz Assessment Hub — Student Authentication (main v65.9.4)

## Student account options

Students can create or access accounts in either of two ways:

- **Google:** Students select Google on either the Sign In or Create Account tab. Google verifies the email address. If no Gifted Brainz student account exists for that email, the server creates one automatically and starts a student session. If an account already exists, the student signs in to that account. Existing inactive accounts remain blocked until an administrator reactivates them.
- **Email and password:** Students provide their name, email address and a password. The server stores a pending registration and sends a six-digit verification code. The student account is activated only after the correct code is entered.

Google account creation does not depend on the email-verification sender. Email/password registration does.

## Required EdgeOne environment variables

Keep all values server-side in the EdgeOne environment. Do not put secrets in browser files or commit them to GitHub.

| Variable | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SECRET_KEY` (or supported legacy `SUPABASE_SERVICE_ROLE_KEY`) | Server-side database access |
| `SESSION_SECRET` | Signs sessions and email verification codes; must be at least 32 characters |
| `ADMIN_PASSWORD` | Administrator access |
| `GOOGLE_CLIENT_ID` | Google Identity Services Web OAuth client ID |
| `RESEND_API_KEY` | Sends email-verification messages |
| `RESEND_FROM_EMAIL` | Verified sender identity used for verification emails, e.g. `Gifted Brainz Tutorial <no-reply@your-verified-domain.example>` |

The sender address must be a sender/domain verified in the Resend account. After adding or changing EdgeOne environment variables, redeploy or restart the API deployment so the runtime receives the values.

## Email registration flow

1. The student submits their full name, email address and password.
2. The API validates the request and checks for an existing account.
3. The password is hashed server-side; the raw password is never stored.
4. A six-digit verification code is emailed to the student.
5. The code expires after 10 minutes. A maximum of five verification attempts is allowed.
6. Successful verification creates the active student account and starts the student session.

Email registration returns HTTP 503 when `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, or a sufficiently long `SESSION_SECRET` is missing, or when the verification message cannot be sent. The student interface should direct the student to Google account creation when email verification is unavailable.

Verification messages use the sender label **Gifted Brainz Tutorial**.

## Database and security

The current email verification flow uses `gb_student_email_verifications` and the existing `gb_students` and `gb_student_sessions` tables. Passwords are hashed server-side through the existing PostgreSQL password-hashing RPC. Verification codes are stored as HMAC hashes, not as plain text.

Google credentials are verified server-side, including signature, issuer, audience, nonce and verified email. A Google account is matched to an existing student by the verified email address before a session is issued. A first-time Google account receives a generated server-side password hash that is not disclosed to the student.

Password recovery uses the server-side Resend configuration and a single-use password-reset link.

## Deployment

`main` is the canonical branch. Deploy the static site and `edge-functions/api/index.js` from the same commit. Keep the EdgeOne variables configured in the production API environment. Never commit API keys, Supabase secrets, admin passwords, or session secrets.
