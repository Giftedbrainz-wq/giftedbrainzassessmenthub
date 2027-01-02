# Gifted Brainz Assessment Hub — v89.0.0 Academy flashcard resources

## Summary

This release extends the existing Academy resource workflow. It does not create a separate flashcard application or replace the current CBT Library, Question Pools, Theory Questions, assignments or Academy navigation.

## Flashcard set management

- Add relational `gb_flashcard_sets` and `gb_flashcards` tables.
- Each set stores examination, subject and topic metadata, a title, description, optional source notes and a review status.
- Each card stores a front, back, optional explanation and display order.
- Administrators can create, edit, approve and archive sets.
- Card edits are saved in one database function transaction. Existing card IDs are retained when a set is edited; removed cards are deleted from that set only.
- Unapproved and archived sets are not shown to students.
- Academy resource assignment accepts only an approved set with subject and topic metadata matching the selected Academy subject and topic.
- A set is attached as a new `flashcard_set` topic resource; existing resource links are retained.

## Student experience

- Approved flashcard sets appear inside the matching Academy topic.
- Students can open a set, flip between question and answer, move to the previous or next card and read an optional explanation.
- Flashcards are included in the topic's not-yet-tracked resource count so a topic does not appear fully complete merely because the student opened other lesson types.
- Student access is derived from the existing signed-in Academy programme and subject access route. The browser does not query the flashcard tables directly.

## Resource editor refinement

- Video lessons show the video link and duration fields.
- Live classes show the live-class link and a required platform selection (WhatsApp, Telegram, Zoom, Google Meet or Other).
- Documents / learning materials show a document URL field.
- Reading / text resources show the content and optional CBT knowledge check.
- The API validates the fields required for each resource type and clears fields that do not belong to that type.
- Existing live-class records retain a blank platform value until an administrator edits them.

## Storage and migration

- Adds a `platform` column to Academy lessons.
- Adds flashcard set/card tables, indexes and RLS.
- Browser roles receive no direct table privileges; the server-side API uses the service role after administrator or student session checks.
- Extends the Academy programme-resource save function to validate approved flashcard sets and their subject/topic mapping.
- No Cloudinary upload flow is included yet. Until the dedicated storage phase is completed, document resources continue to accept HTTPS links. Supabase Storage and existing challenge media workflows are unchanged.

## Verification

- Adds `qa_academy_flashcards_v89.mjs` to the full `npm run check` suite.
- The complete GitHub Actions verification run for commit `3e099b16cd5210f8ea084546a6b7fc65401d4f1b` passed on 2 January 2027.
- The SQL migration is staged in the feature branch only. It has not been applied to the connected production Supabase project.
- Production migration requires an isolated database-branch test and a reviewed deployment plan.

## Follow-on work

- Cloudinary upload from device with authenticated delivery and expiring downloads.
- Per-student flashcard review progress and repetition scheduling.
- AI-generated flashcards from administrator-approved source material.
