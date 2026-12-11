# Gifted Brainz Assessment Examination Academy v51.16.0

## Student entry and dashboard

- The default site entry now begins with student sign-in rather than opening the assessment catalogue directly.
- Students can create an account or sign in with email and password, or continue with Google OAuth.
- Google profile names and pictures are used on the student dashboard. Email-registration users see the name entered when creating their account.
- After authentication, students see a personalised dashboard with recent assessments, recently published assessments and Explore Examinations.
- The subject selector uses a smaller font, and subject names on assessment cards are reduced.
- Existing CBT, Question Pool, result, media and learning flows are retained after the student signs in.
- The administrator workspace remains separate at \`/?admin=1\`.

## Security and configuration

- Student identity is verified server-side through Supabase Auth. A browser-only sign-in state is not accepted as proof of identity.
- The published assessment catalogue returns examination metadata only; it does not expose question text or answer keys.
- Student assessment and resource endpoints require a verified Supabase Auth access token.
- Administrator authentication remains separate and server-controlled.

## Required deployment configuration

1. Add \`SUPABASE_ANON_KEY\` to the EdgeOne server environment. The anon/publishable key may be returned to the browser; never expose \`SUPABASE_SECRET_KEY\` or a service-role key.
2. In the Supabase project used by Assessment Hub, enable Email sign-in and enable Google as an OAuth provider. Configure the Google OAuth client ID and secret in Supabase.
3. Add the deployed academy root URL to Supabase Auth's Site URL and allowed redirect URLs.
4. Deploy the complete source together, including \`academy-portal.js\`, \`academy-portal.css\`, updated \`app.js\`, and \`edge-functions/api/index.js\`.
5. Test email registration and verification, email sign-in, Google sign-in, sign-out, password reset, signed-out access to direct CBT links, and a published assessment after sign-in on staging.

No database migration is required. The catalogue reads existing published \`quizzes\`, \`quiz_sections\` and \`questions\` records.

## Verification boundary

The new portal module and package manifest can be syntax-checked locally. Google OAuth, verification email delivery, password-reset redirects, production Supabase Auth, assessment attempts and deployed EdgeOne behaviour still require staging verification.
