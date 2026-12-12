# Gifted Brainz Assessment Hub v62.0.0 — public entry, operations feedback and icon/brand system

## User-facing objectives delivered

1. Restore the earlier full-width photographic homepage at the root URL.
2. Add loading feedback to student and administrator operations.
3. Replace inconsistent emoji icons with one SVG line-icon system.
4. Reinforce Gifted Brainz navy and royal blue across the student experience.
5. Keep one light appearance and remove Dark Mode controls.

## Root homepage routing

The main application render function now checks the signed-out root route before the legacy public catalogue route. When there is no admin/student login query, no authenticated account and no protected CBT/result link, the root page calls the dedicated photographic homepage renderer. The old “One platform. Many possibilities.” catalogue page remains available only through its separate portal preview route, not as the default root page.

The homepage retains the existing rotating photo assets:
- `assets/cover-bg-student-female.jpg`
- `assets/cover-bg-cbt-hall.png`
- `assets/cover-bg-answer-sheet.jpg`
- `assets/cover-bg-books.jpg`

It keeps the separate Student Login and Administrator Login actions. The watermarked graduation image and solo male image are not in the slideshow.

## Shared loading system

A new script, `global-feedback-v62.js`, wraps same-origin API requests made through the app's `/api` endpoint. It supplies:
- A compact, animated top-of-screen status indicator for slower requests.
- Contextual messages for administrator entry, student workspace, Google sign-in, assessment preparation/submission, saving question-bank data, publishing, file uploads, results and student records.
- A small spinner on the action button that initiated a request, with temporary duplicate-click protection.
- Request counting so concurrent and sequential API operations do not prematurely hide the loading indicator.
- A reduced-motion-aware spinner and progress treatment.

This mechanism covers the existing app API calls on both the student and administrator sides without rewriting each data operation. Existing detailed student workspace and CBT loading screens remain in place.

The static initial fallback in `index.html` has also been replaced with an animated branded opening screen.

## Shared SVG icon system

The global feedback script now provides a reusable set of inline SVG icons and a DOM observer for standalone decorative icon wrappers. The administrator sidebar now uses explicit SVG icon names. The student sidebar and dashboard cards also use the same SVG icon family. Common legacy icon-only emoji/glyphs in UI icon containers are normalised to SVGs while ordinary question text and user-authored content remain untouched.

## Gifted Brainz blue identity

The new stylesheet reinforces:
- Navy blue sidebar and white Gifted Brainz branding.
- Royal-blue active states and primary navigation.
- Blue dashboard icons, charts, links, loading indicators and action states.
- White cards and pale blue-grey backgrounds.
- Restrained gold accents for emphasis.

The student workspace remains based on the clean reference layout: left navigation, compact top bar, dashboard cards, performance chart and responsive content.

## Authentication and assessment safeguards

The existing Google-only student sign-in flow remains intact. The existing administrator password/session flow remains intact. Student records, course data, assessments, results, CBT Library, Question Pools, examination timing, submissions and backend endpoints are not replaced. No schema/database migration is included.

## Dark Mode

Dark Mode remains removed. The application uses the existing single light appearance and no theme switch is added.

## Changed/new files

- `app.js`
- `student-workspace-v59.js`
- `public-home-v60.js`
- `global-feedback-v62.js` (new)
- `brand-and-feedback-v62.css` (new)
- `index.html`
- `package.json`
- `README.md`

## Verification still required

The code is committed to `v58-preview`. Static JavaScript syntax and source-level routing/icon/style checks must pass before release. Actual appearance and loading behaviour must still be verified in the deployed EdgeOne preview browser. Do not claim the live URL is updated until that deployment is confirmed.
