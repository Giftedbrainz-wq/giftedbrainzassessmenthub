# Gifted Brainz Assessment Hub — v60.0.0 Preview

This branch contains the v60 public homepage and account-entry refresh for EdgeOne Preview.

## Public entry and authentication

- The root URL opens a public academy homepage with rotating, student-focused academic backgrounds.
- The homepage offers two separate destinations: Student Login and Administrator Login.
- Student Login opens the existing Google Identity Services sign-in flow only. The previous email/password form, account-creation tabs and promotional blue side panel are removed from the student sign-in screen.
- Administrator Login remains a separate password-protected route at `?admin=1`.
- Signed-out students return to the public homepage after signing out.

## Appearance modes

- Persistent Light mode and Dark mode controls are available.
- Theme controls are included on the public homepage, learner sign-in, student workspace, portal header, active CBT screen, administrator sign-in and administrator workspace.
- The selected mode is stored in the browser and reused on subsequent visits.

## Deployment

- Deploy this branch to EdgeOne Preview for acceptance testing.
- Deploy the complete repository runtime, not only the changed JavaScript: include `index.html`, `app.js`, `auth-gateway-v59.js`, `public-home-v60.js`, `appearance-v60.css`, all existing stylesheet/script assets, images and the existing `edge-functions/api/index.js`.
- Preserve the existing EdgeOne environment variables, especially `GOOGLE_CLIENT_ID`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (or supported legacy service-role key), `ADMIN_PASSWORD`, `SESSION_SECRET`, and `GROQ_API_KEY` where used.
- No database migration is introduced in v60.0.0.
- After deployment, verify the root homepage, Student Login Google popup, Administrator Login, student sign-out, dashboard access, active CBT, and Light/Dark mode on desktop and mobile.
- Do not promote this preview branch to production until the preview has passed acceptance testing.

## Local checks

Run `npm run check` with Node 20 or later.
