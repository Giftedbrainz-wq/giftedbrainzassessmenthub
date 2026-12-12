# Gifted Brainz v60.0.0 — learner sign-in and administrator access

## Public entry

The root website opens the public Gifted Brainz Assessment Examination Academy homepage. Visitors choose either Student Login or Administrator Login.

- Student Login opens the learner gateway at `?student=1`.
- Administrator Login opens the existing administrator password route at `?admin=1`.
- The learner gateway no longer displays email/password sign-in, public email registration, or the former promotional blue side panel.

## Google learner authentication

The student login page uses Google Identity Services in popup mode. The existing server-side `student-google-login` endpoint verifies the Google credential and nonce.

A verified Google sign-in creates a learner record on first use or links to an existing learner with the same verified email address. The Google profile name is used as the learner's display name.

## Google Cloud configuration

1. Configure an OAuth 2.0 Client ID of type Web application in Google Cloud Console.
2. Add the exact EdgeOne website origin (scheme and host only) under Authorized JavaScript origins.
3. Set the generated Web client ID in the EdgeOne environment as `GOOGLE_CLIENT_ID`.
4. The popup flow does not require a redirect URI.
5. Do not add a Google client secret for this Google Identity Services popup flow.

## EdgeOne environment

Retain the existing Preview environment variables:
- `GOOGLE_CLIENT_ID` — public Google OAuth Web client ID, usually ending in `.apps.googleusercontent.com`.
- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY` (or supported legacy `SUPABASE_SERVICE_ROLE_KEY`)
- `ADMIN_PASSWORD`
- `SESSION_SECRET`
- `GROQ_API_KEY` when AI services are enabled
- Existing optional email and EduSpace integration variables where those features are in use.

Do not expose Supabase secret values in browser code. Keep the administrator credential and session secret server-side.

## Appearance preferences

Light mode is the default. The Light/Dark mode control saves the selected preference in the browser and applies it to the homepage, learner sign-in, student workspace, examination screens and administrator workspace.

## Database and API

No SQL migration is introduced by v60.0.0. The current student authentication uses the existing `gb_students` and `gb_student_sessions` data structures and the existing `student-google-login` API action. Deploy the existing EdgeOne API handler together with the updated static frontend so the Google authentication API version remains compatible.

## Preview acceptance

After deploying the `v58-preview` branch to EdgeOne Preview, verify:
- The root URL shows the new public homepage.
- Student Login opens the Google-only learner screen.
- Google popup login and first-use student creation work.
- Administrator Login still accepts the existing administrator password.
- Student sign-out returns to the public homepage.
- Light/Dark mode persists across page reloads and works on the dashboard and active CBT screens.

Do not promote the preview branch to Production until the preview has passed acceptance testing.
