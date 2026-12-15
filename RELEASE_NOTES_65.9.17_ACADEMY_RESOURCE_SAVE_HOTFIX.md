# Gifted Brainz Assessment Hub — Release 65.9.17

## Academy topic resource save hotfix
- Corrected the topic resource save handler to use the multi-element selector for all checked resource inputs.
- This prevents both reported failures: calling `.map()` on a single HTML element and calling `.map()` on `null` when no resource checkbox is selected.
- Strengthened the Academy resource QA check to verify the exact selector and reject the faulty single-element selector.
- Advanced the application script cache version to ensure browsers load the corrected bundle.
