# Gifted Brainz Assessment Examination Academy — v51.20.0

## Student-facing error handling

- Removed the instruction telling students to inspect the EdgeOne deployment.
- Startup failures now display a clear, consistent message asking students to contact the administrator.
- Added a retry button to the startup failure screen.
- Added a 20-second startup watchdog so a page that never completes its initial boot does not remain indefinitely on the loading screen.
- Added handling for failures to load either critical application bundle.
- Added a student-facing runtime error notice for uncaught errors that occur after the page has started.
- Normalised service/API errors in the student experience so technical responses, server messages and hosting details are not exposed.
- Normalised errors in the student sign-in, account-creation, Google sign-in, password-reset and recovery screens.
- Kept the administrator portal's diagnostic messages separate from student-facing messages.
- Preserved successful status messages and access-flow payloads needed by the application.
- Updated JavaScript and stylesheet cache-busting versions to v51.20.0.

## Files changed

- `index.html`
- `app.js`
- `academy-portal.js`
- `styles.css`
- `package.json`
- `README.md`
- `qa_student_errors_v51_20.mjs`

## Verification

Run:

```sh
npm run check
npm run test:errors
npm run test:auth
npm run test:smoke
npm run test:ux
```

The added regression test checks the user-facing wording, retry behaviour, startup watchdog, critical bundle load handling, API/auth error sanitisation, release version and JavaScript syntax.

## Deployment note

The repository can be updated on GitHub, but production EdgeOne deployment and a live browser smoke test must be confirmed in the EdgeOne project. Deploy the full static site and the matching `edge-functions/api/index.js` together. This environment did not provide access to the live EdgeOne runtime during this change, so the production deployment status must not be inferred from a successful GitHub merge.
