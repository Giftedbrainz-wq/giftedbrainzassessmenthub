# Gifted Brainz Assessment Hub v65.9.3 — Portal Page Router Repair

## Root cause
The main render path called `portalPage()` for portal-browse and shared-programme routes, but the function was absent from the current mainline source. Opening a shared programme link therefore raised `Uncaught ReferenceError: portalPage is not defined` and replaced the page with the generic unavailable screen.

## Repair
- Restored a single explicit portal-page router.
- Routed Home, Assessment Centre, Academy, shared Programme, and Course views to their existing renderers.
- Added a safe Home fallback for unknown route values.
- Added a basic Assessment Centre renderer for the existing public examination catalogue.
- Updated the application script cache key to prevent browsers from reusing the broken cached script.
- Added an executable regression test to `npm run check`.

## Verification
GitHub Actions runs the full `npm run check` suite on pushes to `main`. The new test exercises each route, especially the shared Programme route that caused the reported crash.
