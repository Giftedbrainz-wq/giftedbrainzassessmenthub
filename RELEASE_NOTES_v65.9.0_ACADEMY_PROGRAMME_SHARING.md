# Release 65.9.0 — Shareable Academy programme entry

## Programme sharing
- Administrators can copy a direct share link from each published Academy programme.
- The link opens the selected programme detail page rather than the general homepage or programme catalogue.
- Shared links work even when opened in the same browser that has an administrator session.

## Student entry
- Public and private programme pages provide a clear registration/sign-in action.
- The intended programme is retained during student sign-in and email verification.
- After authentication, students return to the programme they opened instead of being sent to the general dashboard.

## Navigation
- Replace emoji arrows used for navigation with plain arrow symbols.

## Data and deployment
- No database migration is needed.
- Deploy the complete `main` branch to EdgeOne.
- The application cache key and package release version are updated to `65.9.0`.
- Run `npm run check`; the new Academy sharing regression test is included in the full suite.
