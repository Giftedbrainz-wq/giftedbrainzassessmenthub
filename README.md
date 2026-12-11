# Gifted Brainz v58.0.0 — EdgeOne deployment package

This is the cleaned runtime package. It contains only files required by the browser application and EdgeOne API. QA scripts, SQL migration files, import fixtures, release records and operational documents are preserved separately in the v58 support archive.

- Runtime: static application files in this directory.
- API handler: `edge-functions/api/index.js`.
- Node: 20 or later.
- Build command: none; the application is served as static files with the EdgeOne API function.
- Optional local syntax check: `npm run check`.

Use the root contents of this folder in the repository root. Preserve any EdgeOne-specific configuration already present in the repository. Do not copy the support archive into the public deployment root.
