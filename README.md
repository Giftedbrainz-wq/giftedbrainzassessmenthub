# Gifted Brainz Assessment Hub — v61.0.0 Preview

This release refreshes the student workspace visual experience while preserving the existing administrator and student application functions.

## Student workspace design

- Adds a fixed left-hand student navigation sidebar with Overview, Learning, My Progress and Account sections.
- Adds a clean top bar with the active page, date, learner identity and sign-out action.
- Redesigns the student dashboard with a welcome panel, summary cards, quick-access cards, course previews, a recent-score chart, assessment discovery and recent results.
- Applies consistent typography, white cards, blue highlights, restrained gold accents, clear spacing and responsive layouts.
- Refreshes the appearance of student assessment, library, question-pool, Academy, results, support and profile pages to match the new workspace frame.
- Adds a mobile layout that changes the full-height sidebar into a compact horizontally scrolling navigation.

## Loading experience

- Replaces the student workspace's static loading page with an animated Gifted Brainz emblem, moving progress indicator, synchronisation caption and shimmer skeleton cards.
- Gives the other portal loading state a more visible animated treatment.
- Respects the browser's reduced-motion preference.

## Appearance

- Removes Dark Mode and Light/Dark switch controls from the public homepage, student login, student workspace, active CBT and administrator pages.
- The application now uses one consistent Light Mode appearance.

## Existing functions preserved

- Existing Google Identity Services student authentication and server-side student sessions.
- Existing administrator password login and session validation.
- Existing student records, assigned assessments, results, CBT Library, Question Pools, Academy courses, support and profile actions.
- Existing CBT timing, submission, results and activation rules.
- Existing API handler and database schema. No SQL migration is introduced.

## Frontend files changed or added

- `app.js` — student-specific dashboard shell and light-only appearance.
- `student-workspace-v59.js` — student sidebar, dashboard cards, performance chart and animated workspace loading.
- `student-workspace-v61.css` — new dashboard visual system, responsive layouts and loading animations.
- `public-home-v60.js` — remove theme-switch behaviour; enforce light appearance.
- `auth-gateway-v59.js` — remove theme control from Google-only student sign-in.
- `index.html` — load the v61 stylesheet and updated frontend script versions.
- `package.json` — release version and syntax check.

## Preview deployment

Deploy the `v58-preview` branch to the EdgeOne Preview environment. Deploy the full runtime rather than copying only the changed files. Preserve all current EdgeOne environment variables and the existing `edge-functions/api/index.js`.

Verify the following on desktop and mobile:
1. Student Google sign-in and return to the student dashboard.
2. Sidebar navigation to every existing student section.
3. Dashboard statistics, performance chart, course cards and recent results.
4. Animated loading during student workspace and assessment data loading.
5. Active CBT start, navigation, timer, submission and result access.
6. Administrator login and dashboard.
7. Confirm there is no Dark Mode control anywhere in the app.

The updated source has passed JavaScript syntax checks. Live visual verification remains subject to deployment to EdgeOne Preview.
