# Gifted Brainz Assessment Hub — Release 65.9.16

## Academy topic resource saving
- Fixed the Add Resource save handler so it collects all checked topic-resource inputs with the multi-element selector.
- Previously, the handler called `.map()` on the single-element selector, which returned one element when a resource was checked and `null` when none was checked. This caused the reported `map is not a function` and `Cannot read properties of null (reading 'map')` errors before the save request could be sent.
- Added a regression assertion to prevent the single-element selector from being used for multi-resource collection.
- Bumped the application script cache version so browsers request the corrected bundle.
