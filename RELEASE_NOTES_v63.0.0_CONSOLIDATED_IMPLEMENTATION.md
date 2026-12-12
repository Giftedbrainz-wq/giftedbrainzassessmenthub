This v63.0.0 preview note is historical. The current mainline is v64.0.0 and intentionally removes the signup verification-code workflow. See RELEASE_NOTES_v64.0.0_MAINLINE_CONSOLIDATION.md for the current behaviour.

# Gifted Brainz Assessment Hub v63.0.0 — consolidated platform improvements

## Public homepage

The signed-out root route always opens the photographic Gifted Brainz homepage, including when an older student session token remains in the browser. The homepage offers separate Student Login and Administrator Login choices. The old “One platform. Many possibilities.” catalogue landing page is no longer used by the root route; the legacy portal-preview query is redirected to the public homepage.

## Student authentication

The student sign-in page contains Sign In and Create Account tabs. Sign In retains Google and email/password authentication. Create Account sends a six-digit verification code before a student record is created.

Verification codes:
- Are generated server-side and stored as keyed HMAC hashes.
- Expire after 10 minutes.
- Permit a maximum of five incorrect attempts.
- Enforce a 60-second resend delay and a maximum of five emails in one hour.
- Are verified before a record is inserted into `gb_students`.

Resend, send-code and verify-code actions are exposed as separate API actions. The legacy unverified `student-register` endpoint returns HTTP 410 and does not create accounts. The Resend sender display name is set to “Gifted Brainz Tutorial”; the actual sender address is taken from the verified `RESEND_FROM_EMAIL` EdgeOne configuration.

## Session inactivity

Student sessions have a 14-day sliding inactivity window. The API checks `last_seen_at` on each authenticated student request, revokes sessions that have been idle for 14 days, and extends the expiry on active sessions. Student account and learning records remain untouched when a session expires.

## Loading

The v63 global feedback script replaces the prior floating loading pill with one full-screen central loading surface for page-level API reads and login/session actions. The loader includes a rotating logo ring, one animated horizontal progress bar and one contextual message which cycles through concurrent operations. Smaller POST mutations use an inline spinner on the initiating button.

The student-specific skeleton screen is no longer displayed in parallel with the central loader. The initial HTML boot fallback uses the central design as well.

## Icons and branding

A shared SVG icon library and DOM normaliser replace known emoji/glyph icons in UI tabs, buttons, headings, labels, icon containers and empty states. The Intelligence Centre tabs and Engagement & Operations tabs now render SVG icons directly, and the Academy empty-state illustration is an SVG. Navy/royal blue styling is reinforced through the student interface. Dark Mode remains removed.

## Database

Migration `20261212122252_gb_student_email_verification_v63` creates the pending email verification table with Row Level Security enabled and no privileges granted to `anon` or `authenticated`. Server-side service-role access is used by the EdgeOne API.

## Changed files

- `app.js`
- `auth-gateway-v59.js`
- `student-workspace-v59.js`
- `edge-functions/api/index.js`
- `public-home-v60.js`
- `global-feedback-v63.js` (new)
- `brand-and-loading-v63.css` (new)
- `index.html`
- `package.json`
- `README.md`
- `supabase/migrations/20261212122252_gb_student_email_verification_v63.sql` (new)

## Environment and deployment

Email verification requires EdgeOne variables `RESEND_API_KEY`, `RESEND_FROM_EMAIL` (verified sender address/domain) and `SESSION_SECRET`. The application sets the sender display name to Gifted Brainz Tutorial.

Deploy the complete `v58-preview` branch, including static frontend and EdgeOne API function, to the intended EdgeOne preview environment. Preserve current Supabase and administrator credentials. The source and database migration changes are committed/applied; live EdgeOne deployment and browser-level acceptance testing remain outstanding.
