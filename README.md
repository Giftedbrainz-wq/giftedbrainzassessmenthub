# Gifted Brainz Assessment Hub — v62.0.0 Preview

This release restores the photographic public homepage and adds application-wide operation feedback, a shared SVG icon system and stronger Gifted Brainz blue branding.

## Public homepage

- The root URL now explicitly renders the photographic Gifted Brainz welcome page for signed-out visitors.
- The previous catalogue-style “One platform. Many possibilities.” page is no longer used as the root homepage.
- The page rotates through the existing student-focused study, CBT room, answer-sheet and books backgrounds.
- The landing page provides only the two primary entry choices: Student Login and Administrator Login.
- The student sign-in still uses the existing Google-only learner gateway; administrator sign-in remains separate.
- The application will show an animated branded loading fallback rather than falling back to the old catalogue page if the homepage script is unavailable.

## Application-wide loading feedback

- Added a shared network-operation indicator by wrapping same-origin `/api?action=...` requests.
- It covers the existing application API calls across both student and administrator experiences, including authentication, dashboard data, catalogue access, assessment actions, results, student records, Academy, question bank, pools, settings, publishing and file processing requests that use the API.
- The top status indicator is delayed briefly to avoid flashing for very fast requests.
- Action buttons receive an inline spinner and temporary disabled state while their API request is active.
- Loading messages are contextual, e.g. opening the administrator portal, preparing the student workspace, publishing an assessment, saving questions, loading results, submitting an examination and uploading a file.
- The existing student workspace animated skeleton and CBT loading experience are retained.
- The administrator login, dashboard and data operations also receive the global feedback indicator.

## Icons and visual identity

- Replaced the administrator sidebar emoji icons with consistent inline SVG line icons.
- Replaced the primary student sidebar and dashboard icons with the same SVG icon family.
- Added a MutationObserver-based normaliser for decorative icon containers across public, student and administrator screens, so known standalone emoji/glyph icons are rendered as SVGs rather than mixed emoji.
- Reinforced Gifted Brainz navy and royal blue across the student sidebar, active navigation, welcome panel, dashboard metrics, action icons and loading indicators.
- Retained white surfaces, subtle blue-grey borders and restrained gold accents.

## Appearance

- Dark Mode remains removed. The application uses one consistent light appearance.
- No Light/Dark switch is displayed on the homepage, student screens, administrator screens or CBT interface.

## Existing functions preserved

- Google Identity Services student authentication and server-side student session.
- Administrator password authentication and session validation.
- Student records, assigned assessments, CBT Library, Question Pools, Academy, results and support.
- Existing examination timing, answer saving, submission, review, scheduling and access rules.
- Existing API implementation, Supabase schema and EdgeOne environment variables. No database migration or authentication backend change is introduced.

## Files changed or added

- `app.js` — force the photographic homepage at the root URL; SVG icons in administrator navigation.
- `student-workspace-v59.js` — SVG icons across student navigation and dashboard.
- `public-home-v60.js` — SVG entry icons on the photographic homepage.
- `global-feedback-v62.js` — global API-operation feedback, button spinners and shared icon library.
- `brand-and-feedback-v62.css` — operation indicator, branded loading splash, blue design system and responsive styling.
- `index.html` — loads the new global feedback and brand styles; animated boot fallback; cache versions.
- `package.json` — release version and global feedback syntax check.

## Preview deployment and acceptance

Deploy the `v58-preview` branch to the EdgeOne environment serving the preview site. Deploy the complete frontend runtime, not only the changed files. Keep existing EdgeOne environment variables and `edge-functions/api/index.js` unchanged.

Verify:
1. Opening the root URL displays the rotating photographic homepage, not the old “One platform” catalogue page.
2. Student Login opens the Google-only screen.
3. Administrator Login still works with the existing administrator credentials.
4. API operations on both sides display contextual loading feedback and inline button spinners.
5. Student dashboard, assessment pages, CBT Library, Question Pools, Academy and results remain functional.
6. Administrator dashboard, analytics, Portal Manager, student records, CBT creation, question bank, publishing and settings remain functional.
7. Navigation icons use the shared SVG style.
8. Gifted Brainz blue is clearly visible throughout student screens.
9. No Dark Mode control remains.
10. Desktop and mobile layouts remain usable.

JavaScript syntax checks are part of `npm run check`. Live visual and EdgeOne deployment verification remain outstanding until the preview branch is deployed.
