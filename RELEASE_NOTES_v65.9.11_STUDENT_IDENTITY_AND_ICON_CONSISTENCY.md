# Gifted Brainz Assessment Hub v65.9.11 — Student Identity and Icon Consistency

## Student programme workspace
- Hide the top account/avatar/sign-out block on mobile programme-detail pages only.
- Preserve programme information, desktop layout, sidebar account controls and account controls on other student pages.

## CBT candidate identity
- Use the verified student profile from the authenticated student-dashboard endpoint for CBT identity.
- Populate the attempt record and leaderboard with the Google-linked name and email.
- Do not ask authenticated students to re-enter name or email.
- Continue to request other test-specific fields configured by an assessment administrator.
- Preserve the existing public CBT identity flow for students without an authenticated Gifted Brainz session.

## Interface icons and arrows
- Use shared SVG line icons for system navigation, controls and action indicators.
- Stop converting every leading glyph into a colourful emoji.
- Preserve administrator-selected Academy subject emoji and meaningful achievement/brand decoration.
- Keep directional indicators as ordinary Unicode arrows where text arrows are appropriate.

## Release
- Application version: `65.9.11`
- Cache keys updated for the modified frontend bundles and mobile stylesheet.
