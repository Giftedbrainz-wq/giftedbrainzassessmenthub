# Gifted Brainz Assessment Hub v60.0.0 — public homepage and Google-only student entry

## Public homepage

- Signed-out visitors opening the root URL now see a separate public homepage.
- The hero rotates between the existing student study, CBT room, answer-sheet and books backgrounds.
- The public entry page has clearly separated Student Login and Administrator Login actions.
- The homepage includes a persistent Light/Dark mode control.
- The prior public landing route is not replaced when a visitor explicitly opens the `?portal` preview route.

## Student login

- Student Login opens at `?student=1`.
- The existing Google Identity Services popup and server-side `student-google-login` endpoint are retained.
- The visible learner sign-in page contains only the Google sign-in control. The email/password form, Create Account tab, public email-registration controls and blue promotional side panel are removed from this page.
- First-time student account creation remains handled through the existing Google sign-in flow, as configured in v59.
- A Google configuration failure now asks the learner to contact the administrator; it no longer suggests the removed email sign-in route.
- Signing out returns the learner to the public homepage.

## Administrator login

- Administrator Login continues to use the existing password-authenticated route at `?admin=1`.
- The existing administrator password login and health check are retained.
- A back-to-homepage link and appearance toggle are added.

## Light and dark appearance modes

- Light mode remains the default.
- The selected mode is stored in browser local storage and is reused on return visits.
- Theme controls are shown on the public homepage, Google-only learner sign-in, administrator sign-in, administrator workspace, student workspace and active CBT header.
- Dark-mode styling covers primary application surfaces, navigation, cards, form fields, examination screens and result views.

## Files changed or added

- `app.js` — public/student/admin routing, theme application and controls.
- `auth-gateway-v59.js` — clean Google-only learner sign-in page.
- `public-home-v60.js` — rotating public homepage and persistent theme control.
- `appearance-v60.css` — homepage, learner-login and light/dark styling.
- `index.html` — loads the new files with updated cache versions.
- `package.json` — release version and syntax-check script.

## Verification

- JavaScript syntax checked for `app.js`, `auth-gateway-v59.js` and `public-home-v60.js`.
- Confirmed homepage and sign-in routes in the application entry code.
- Confirmed the student login template no longer includes email/password inputs or registration tabs.
- Confirmed all four carousel image assets are present in the repository.
- Confirmed the new styles and scripts are referenced by `index.html`.
- Live EdgeOne preview verification is still required after this branch is deployed.
- No SQL migration or API authentication change is introduced by this release.
