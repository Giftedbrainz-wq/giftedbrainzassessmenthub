# Gifted Brainz Assessment Hub — v65.8.9

## Academy topic-specific Question Bank behaviour
- When an administrator assigns the Question Bank to an individual Academy topic, the student read endpoint now returns questions for that topic only.
- The answer endpoint applies the same topic filter, so a student cannot submit an answer to a different topic through the topic-scoped Question Bank route.
- Subject-wide Question Bank assignments continue to work without a topic filter.
- Existing subject allowlists and private programme entitlement checks remain in force.

## Native emoji presentation
- Academy student navigation uses native, colourful platform emoji characters for subject/topic/resource actions instead of monochrome outline-icon substitutes.
- The subject emoji chosen in the administrator's subject editor is now shown on the student programme subject card.
- The subject editor helper text now describes the visible emoji behaviour without technical encoding language.
- Updated the Academy stylesheet and application cache versions.

## Verification
- Added regression coverage for topic-scoped Question Bank retrieval and answer validation.
- Added checks for subject emoji rendering, native emoji mapping, and cache versions.
- Corrected stale version expectations in the existing Academy/authentication regression tests.
