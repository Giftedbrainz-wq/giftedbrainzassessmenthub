# Gifted Brainz Assessment Hub — v51.18.1

## Public homepage and entry routes

- The public root page is now a distinct academy landing page with rotating academic photographs.
- The landing page provides two separate entry actions: Student Login and Administrator Login.
- Student Login opens `?student=1`; Administrator Login opens the existing `?admin=1` administrator route.
- The administrator login view includes a return-to-homepage link.

## Student authentication

- The student sign-in page is a clean, separate screen.
- Google OAuth is the only student sign-in action shown.
- The previous email/password sign-in form, registration form, reset-password controls and promotional split-panel copy are not shown on the student login page.
- The existing Google OAuth flow and authenticated student dashboard remain connected.

## Appearance modes

- Added a persistent Light mode / Dark mode switch.
- The selected mode is stored in the browser and applied on return visits.
- Theme controls are available on the public homepage, student sign-in page, student dashboard, student assessment pages, active CBT header, Question Pool study screens, administrator login and administrator dashboard.
- Dark styling covers the principal navigation, forms, cards, result pages, question screens and examination surfaces.

## Files to deploy

Deploy the complete frontend build, including:
- `index.html`
- `academy-portal.js`
- `academy-portal.css`
- `appearance-v51.18.css`
- `app.js`
- all existing referenced assets and supporting files

Retain the existing EdgeOne API deployment and environment configuration. No database migration was introduced for this release.

## Verification performed

- JavaScript syntax checks passed for `app.js` and `academy-portal.js`.
- Confirmed the landing, student and administrator routes in the source.
- Confirmed that the student view renders a Google-only sign-in control.
- Confirmed that all four slideshow image assets exist in the repository.
- Confirmed that light/dark theme controls are wired to persistent browser preference.
- Browser-level and live EdgeOne deployment verification remain outstanding until the updated frontend is deployed.
