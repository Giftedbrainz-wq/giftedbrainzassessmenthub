# Gifted Brainz Assessment Examination Academy — v51.19.0

## Student sign-in and account creation

- Restores email/password sign-in alongside the existing Google OAuth option.
- Adds a student account-creation form with full name, email address and password.
- Creates email/password accounts through the server-side Supabase Admin API and marks their email as confirmed at creation. Students do not receive or enter an email verification code or signup confirmation link.
- Keeps the Supabase secret key on the server; it is never returned to or referenced by browser code.
- Adds a per-IP signup attempt limit and same-origin request check to reduce automated and cross-site account-creation abuse.
- Removes the redundant API check that rejected otherwise valid student access tokens when the email-confirmation timestamp was absent.
- Retains password-reset email links and the password recovery screen. This is account recovery, not a signup verification step.
- Retains Google OAuth and the authenticated student dashboard.

## Files changed

- `academy-portal.js`
- `academy-portal.css`
- `appearance-v51.18.css`
- `edge-functions/api/index.js`
- `index.html`
- `package.json`
- `qa_auth_v51_19.mjs`

## Server configuration

The EdgeOne API must already have `SUPABASE_URL` and the Supabase server secret (`SUPABASE_SECRET_KEY`, or the supported legacy service-role alias) configured. The public `SUPABASE_ANON_KEY` / publishable key remains required for the browser Supabase client. Do not add a server secret to frontend environment variables or static files.

No database migration is required. New email/password users are confirmed by the authenticated server-side Admin API request.

## Verification

Run:

```sh
npm run check
npm run test:auth
npm run test:smoke
npm run test:ux
```

The authentication regression test checks the email/password, Google, reset and recovery wiring, server-side auto-confirm behaviour, absence of privileged keys in the browser, the server email-confirmation gate removal and updated asset cache versions.

Live provider sign-in, OAuth redirect, email delivery, EdgeOne runtime execution and production browser testing still require the deployed site and real provider configuration.
