# Gifted Brainz Assessment Hub v65.9.4 — Student Google Registration

## Changes
- Added Google account creation to the Create Account tab alongside email/password registration.
- Google Identity Services uses signup context and the `signup_with` label on the Create Account tab.
- First-time verified Google accounts are created automatically; returning verified Google users sign in to their existing student account.
- Pending email-verification data for the same verified Google email is removed to prevent obsolete codes from being reused.
- Google authentication reports whether a new account was created.
- Email-verification setup failures show an actionable student-safe message and offer Google as an alternative.
- Updated the authentication setup guide and added regression tests.
- Updated the app cache key to `65.9.4`.

## Required production configuration
Email/password registration requires `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and a `SESSION_SECRET` of at least 32 characters in EdgeOne. The Resend sender must be verified. Repository changes cannot set provider secrets.
