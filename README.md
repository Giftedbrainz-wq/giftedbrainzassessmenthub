# Gifted Brainz Assessment Hub — v63.0.0 Preview

This release consolidates the public homepage, authentication, loading, icon and brand improvements.

## Public homepage and routes

- The root URL displays the photographic Gifted Brainz landing page with rotating student-focused academic backgrounds.
- The only primary entry choices are Student Login and Administrator Login.
- The earlier catalogue-style “One platform. Many possibilities.” page has been removed from the application homepage route.
- The legacy `?portal=1` entry redirects to the public homepage instead of opening the old catalogue page.
- `?admin=1` continues to open the administrator login/dashboard.
- `?student=1` opens the Student Portal. If a student has a valid session, the portal prepares the dashboard directly; otherwise the sign-in page appears.
- The carousel uses the existing female-student, CBT-room, answer-sheet and books image assets. The solo male and watermarked graduation images are excluded.

## Central loading system

- Adds one full-screen, central Gifted Brainz loading screen for page-level API reads and sign-in/session operations.
- The central screen uses an animated logo ring, one horizontal animated progress bar and a single contextual message that changes as concurrent work proceeds.
- The old floating top loading pill and additional small loader indicators are hidden/not loaded.
- The student dashboard no longer renders a second skeleton loader while the central loading screen is active.
- Smaller POST mutations use a spinner on the initiating button instead of a full-page overlay.
- Loading feedback covers the administrator and student API routes, including bootstrap, student dashboard, catalogue, results, library, academy, assessments, question bank, publishing, file uploads and examination actions.
- The initial HTML boot fallback uses the same central loading design.
- Reduced-motion preferences are respected by the loading animations.

## Student authentication

- Student Login now has Sign In and Create Account tabs.
- Sign In supports the existing Google Identity Services flow and existing email/password accounts.
- Create Account collects the learner's name, email and password, then requests a six-digit email verification code.
- The student enters the code before a student record and authenticated session are created.
- Verification codes expire after 10 minutes. The server limits incorrect attempts to five and resend requests to one per minute/five per hour.
- Verification codes are HMAC-hashed with the server-side `SESSION_SECRET`; pending registration data is stored only in the server-side verification table.
- The direct unverified `student-register` API route is blocked. Email creation must pass through verification.
- Verification and password-reset emails use the sender display name **Gifted Brainz Tutorial**.
- The existing Google sign-in and email/password login flows remain available.

## Student inactivity policy

- Student sessions use a sliding 14-day inactivity limit.
- Each authenticated student API request updates `last_seen_at` and moves `expires_at` forward by 14 days.
- A session inactive for 14 consecutive days is revoked on its next request.
- Expiring a session does not remove student records, examination attempts, results, Academy progress or other learning data.

## Database migration

- Adds `public.gb_student_email_verifications` for pending email registrations.
- Row Level Security is enabled.
- Browser roles `anon` and `authenticated` have no table privileges; the EdgeOne service role performs server-only access.
- No existing student records or results are modified.

## Icons and brand identity

- Uses a consistent inline SVG line-icon family across navigation and interface controls.
- Converts remaining known emoji/glyph prefixes in UI tabs, buttons, headings, cards and empty states into SVG icons.
- Explicitly replaces the missed Intelligence Centre tabs, Engagement & Operations tabs and Academy empty-state icon.
- Strengthens Gifted Brainz navy and royal blue, with white/pale-blue surfaces and restrained gold.
- Dark Mode is removed; the application uses one light appearance.

## Main files updated or added

- `app.js`
- `auth-gateway-v59.js`
- `student-workspace-v59.js`
- `edge-functions/api/index.js`
- `public-home-v60.js`
- `global-feedback-v63.js` (new)
- `brand-and-loading-v63.css` (new)
- `index.html`
- `package.json`
- `supabase/migrations/20261212122252_gb_student_email_verification_v63.sql`

## EdgeOne deployment requirements

Deploy the complete `v58-preview` branch to the EdgeOne environment serving the Assessment Hub. Deploy the static frontend and the updated Edge Function/API together. Preserve the existing Supabase and administrator environment settings.

Email verification requires these existing EdgeOne environment variables to be set correctly:
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL` — a sender address/domain verified in Resend
- `SESSION_SECRET`

Also retain `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (or the supported legacy service-role key), `GOOGLE_CLIENT_ID`, `ADMIN_PASSWORD` and other existing application variables.

The sender display name is set by the application to Gifted Brainz Tutorial; the email address/domain still must be verified by the email provider.

## Verification status

- JavaScript syntax checks have been run for the changed application, authentication, workspace, public-home and global-loader scripts.
- The EdgeOne API module has been syntax-checked after removing its module export statements for the test.
- Route source checks confirm the old homepage headline is no longer used and the student/admin routes remain separate.
- Supabase verification-table migration has been applied.
- Live browser verification and EdgeOne redeployment are still required. This GitHub change does not by itself publish the new build to the live site.
