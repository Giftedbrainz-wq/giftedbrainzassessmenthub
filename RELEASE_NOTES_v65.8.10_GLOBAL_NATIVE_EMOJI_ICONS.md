# Gifted Brainz Assessment Hub v65.8.10 — Global Native Emoji Icons

- Replaced the shared SVG icon renderer with a single native emoji renderer used by administrator navigation, student navigation, public entry points, Academy resources, dashboard cards and shared icon surfaces.
- Removed the global behaviour that converted emoji and legacy symbols back into monochrome SVG artwork.
- Normalized remaining legacy monochrome pictograms in icon containers and leading action labels into colourful platform emoji.
- Preserved administrator-selected Academy subject emoji values rather than substituting a generic icon.
- Updated student account shortcuts and the global emoji font stack for Apple, Windows and Linux emoji fonts.
- Added a global regression test and cache-busted the updated shared script, authentication bundle and stylesheet.

Verification is run by the repository GitHub Actions workflow after the commit reaches main.
