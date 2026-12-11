# Gifted Brainz v59.0.0 — authentication setup

## New sign-in experience
The public website now opens at a mandatory learner sign-in gateway. Learners can:
- Sign in using their existing Gifted Brainz email/password account.
- Continue with Google. A verified Gmail or Google Workspace sign-in creates a learner account on first use, or links to an existing Gifted Brainz learner record with the same verified email. The Google account profile name becomes the displayed learner name.

The administrator sign-in remains separate and is still available through the administrator route.

## Google Cloud configuration
1. In Google Cloud Console, configure an OAuth 2.0 Client ID of type Web application.
2. Add the exact EdgeOne Preview origin (scheme and host only) under Authorized JavaScript origins.
3. Use the generated Web client ID in EdgeOne Preview.
4. No redirect URI is required for the popup flow used by this release.

## EdgeOne Preview environment
Add this variable to Preview only:
- GOOGLE_CLIENT_ID — the public Google OAuth Web client ID, usually ending in .apps.googleusercontent.com.

Do not add a Google client secret for this Google Identity Services popup flow. Do not expose Supabase secret values in browser code.

Retain existing v58 environment variables:
- SUPABASE_URL
- SUPABASE_SECRET_KEY (or the supported legacy SUPABASE_SERVICE_ROLE_KEY)
- ADMIN_PASSWORD
- SESSION_SECRET
- GROQ_API_KEY when AI services are enabled
- existing optional email and EduSpace integration variables where those features are in use.

After Preview acceptance, add GOOGLE_CLIENT_ID to Production and register the production website origin with the same OAuth web client.

## Email sign-in behaviour
Email/password sign-in is for learner accounts already created by a Gifted Brainz administrator. New learners can create their learner profile through Google sign-in. This release does not add unverified public email/password registration.

## Database
No SQL migration is introduced. The release reuses gb_students and gb_student_sessions. The v58 database migration does not need to be rerun.

## Access controls
The public homepage, catalogue, subject pages, and student workspace are gated by the student sign-in screen. The API also requires a valid student session to retrieve public quiz, CBT Library and Question Pool resources. The administrator route remains separate.
