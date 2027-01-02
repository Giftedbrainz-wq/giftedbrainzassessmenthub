# Master Development Prompt — Initial Audit and Implementation Plan

Audit date: 2027-01-02  
Repository: `Giftedbrainz-wq/giftedbrainzassessmenthub`  
Target branch for this work: `master-spec-implementation-2027-01-02`  
Production branch: `main` (not modified by this audit)

## 1. Scope and change-control

This work is governed by the uploaded **Gifted Brainz Assessment Hub — Complete Master Development Prompt**. It is an enhancement of the existing application, not a replacement.

No production code, production database rows, migrations, project settings, or deployment configuration were changed during this audit. All code work is to be staged on the named implementation branch. No destructive production operation is permitted. Existing assessments, question banks, attempts, results, Academy programmes, student records and resource links must remain intact.

The live web application could not be opened from the audit browser, so its currently served build and live visual behaviour remain unverified. The repository and connected Supabase project were inspected directly.

## 2. Repository and runtime baseline

- Current inspected `main` tree: commit `1b58434560bf37d04972ac34588d76a309ee44f4`.
- `package.json` reports version `65.9.19`; `README.md` still labels the application `v65.9.1`. Release metadata is inconsistent and should be reconciled during the release/documentation phase.
- Main application files include `app.js`, `styles.css`, `index.html`, `daily-challenge-v51.11.js`, `student-workspace-v59.js`, and `edge-functions/api/index.js`.
- The application uses an EdgeOne server-side API with Supabase as the relational store. The API source contains the Daily Challenge routes, assessment attempt/result routes, Academy routes, Question Pool routes, and AI review routes.
- The source tree contains an existing MathJax/KaTeX-style rendering integration through shared rich-content/math helpers. The detailed acceptance matrix must still test all the contexts required by the master prompt.
- The package expects Node.js 20 or later. The repository provides a `npm run check` script and multiple regression scripts.

## 3. Connected database baseline

The connected Supabase project is `Gifted Brainz CBT website`, reference `eetyykmryavghpxjlpsr`, and was reported `ACTIVE_HEALTHY` during this audit.

Current table counts observed during the audit include:

| Area | Observed records |
|---|---:|
| Quizzes | 210 |
| Questions | 16,381 |
| Attempts | 6,292 |
| Attempt answers | 123,815 |
| CBT libraries | 10 |
| CBT library items | 261 |
| Question pools | 5 |
| Question Pool topics | 79 |
| Students | 229 |
| Academy programmes | 2 |
| Academy courses/subjects | 15 |
| Academy modules | 44 |
| Academy lessons | 26 |
| Academy enrollments | 1 |
| Academy lesson-progress rows | 1 |
| Academy programme-resource links | 16 |
| Manual theory Daily Challenges | 18 |
| Manual theory Daily Challenge submissions | 100 |
| Brainz Biltz challenges | 1 |

These counts are a read-time snapshot, not a promise that records will remain unchanged. No records were edited or deleted.

The latest migration recorded in Supabase at audit time was `20261216144006_preserve_historical_academy_plan_on_any_programme_edit`. The repository's migration folder includes the matching migration history through that date.

Database security checks returned no warning-level findings. Informational findings included tables with RLS enabled but no individual policies, and unused indexes. The table-grant inspection showed server-role grants; no direct `anon` or `authenticated` table grants appeared in the returned grant set. This is consistent with the current server-mediated data-access design. **Do not add blanket RLS policies or expose table access to browser roles merely to silence the informational linter findings.** Review any table-specific policy only in the context of its actual server/client access path.

## 4. First-pass feature audit against the master prompt

Status labels: **Existing** = observed in source/database; **Partial** = a related implementation exists but does not yet satisfy the full requirement; **Gap** = no corresponding implementation was found in the inspected source/schema; **Verify** = requires deeper code tracing or live staging tests.

### Phase 1 — Inspection and visual foundation
- Existing: one integrated static application, one EdgeOne API, Supabase data store, existing student/admin workspaces and current regression scripts.
- Gap/contradiction: the current application code explicitly forces the light theme. The master prompt requires a unified dark visual system. Several screens still render emoji/Unicode pictograms, while the prompt requires a consistent vector icon set.
- Verify: full mobile pass at 320, 360, 375, 390 and 430 px, tablet/desktop, both orientations, plus navigation and accessibility.

### Phase 2 — Academy dashboards and progress
- Existing: programme, course, module and lesson tables; enrollments; lesson progress; programme-resource links; student programme workspace and administrator programme management.
- Partial: the current data model is `programme → course → module → lesson`. The prompt describes `programme → subject → topic → resources`; courses can map to subjects and modules to topics, but that mapping and its ordering/completion semantics must be checked before schema or UI changes.
- Partial: lesson completion is represented, but the complete per-student programme/subject/topic progress model, resource-access idempotency, assigned-CBT completion, Current Studying and Up Next rules, and accurate programme-level metrics still require end-to-end verification.

### Phase 3 — Simplified resource management
- Existing: programme resource assignments support assessment, Question Pool, Question Bank, theory question and assignment resources. Question Pool-to-topic association is present.
- Partial: lesson rows support lesson type, content, media URL, resource URL, duration and linked CBT. The remaining resource form and upload UX still need a complete redesign and browser acceptance.
- Implemented on the isolated branch: an interactive flashcard-set option is now available in the topic Add Resource menu. Administrators can create and edit 2–24 front/back cards (450 characters per side); students flip through every card and submit a review-completion action.
- Compatibility: flashcard data is stored in a versioned content envelope inside the existing gb_academy_lessons record using the already-supported article lesson type. No new table or resource-link type was added, and existing lesson records remain unchanged.
- Progress: flashcards are not auto-completed when opened. The student interface requires each card to be flipped; the server checks that the submitted reviewed-card count matches the validated card set before recording flashcards_reviewed. This records review interaction, not demonstrated mastery.
- QA: qa_master_academy_flashcards_v87.mjs is included in npm run check.

### Phase 4 — Cloudinary storage
- Gap: no Cloudinary integration was found in the inspected app/API source. Existing Supabase storage and URL-based resources must remain backward compatible during any future integration.
- Dependency: secure server-side upload service, server-only Cloudinary credentials, metadata persistence, private delivery, file validation, and migration/rollback status.

### Phase 5 — Personalised Study Planner
- Gap: no complete exam/subject/topic syllabus manager, student timetable generator, study-session timer, active-time tracker, or missed-session rescheduler was found in the inspected application source/schema.
- Dependency: establish approved syllabus structures and student-specific plan/session records before building UI.

### Phase 6 — Preparation Centre
- Gap: a dedicated Preparation Centre feature hub with the requested Mistake Book, approved flashcards, AI Tutor, Revision Materials and Examination Readiness was not found.
- Partial: the current app has Question Pool study/practice functionality and an AI study helper in limited learning flows. That does not yet establish the requested general, context-aware AI Tutor.
- Gap/verify: Study Groups and subject-based Academic Challenges require a feature-level audit; group tables exist but contain no observed memberships in this database snapshot.

### Phase 7 — Automated AI Daily Challenge
- Existing but distinct: the current `daily_challenges` implementation is an administrator-authored constructed-response/theory-question system. It supports typed or photographed answers, official-answer release, AI grading and manual score review. It must be preserved.
- Gap: the prompt's automated multiple-choice challenge system for every enabled examination-subject-date combination was not found. The current table has no explicit examination/date identity or question-set relation for that model, and no 7:00 AM Africa/Lagos scheduled generation runner was found.
- Required architecture: a separate automation/configuration/run-history/question-set model using the existing curated `questions` bank first, with AI fallback only for shortages, deterministic challenge identity, uniqueness, validation, publication embargo, safe retries and historical retention. Do not repurpose or break the manual theory-question workflow.

### Phase 8 — Three distinct leaderboards
- Existing: per-CBT leaderboard support is present; Brainz Biltz has its own challenge leaderboard.
- Gap/verify: the required all-time/filtered Central Student Leaderboard and a Daily Challenge leaderboard for each exam-subject-date were not identified as complete. The current manual theory-question Daily Challenge is not the requested automated MCQ challenge.
- Requirement: preserve three independent scoring rules, privacy filters and history.

### Phase 9 — Corrections, AI Review and submission reliability
- Existing: CBT result handling, submission state, retry logic and a View Corrections action exist.
- Partial: corrections are currently presented through an overlay/modal, not yet demonstrated to meet the dedicated CBT-like review environment, full question navigator, GREEN/RED/WHITE states, full original-media preservation and mobile acceptance criteria.
- Mismatch: the current `attempt-ai-review` API generates a lesson-style personalised revision with explanations, formulas, worked examples and practice. The prompt explicitly requires AI Review to report missed topics and counts only. This needs a deliberate, tested simplification, while the separate AI Tutor remains a teaching feature.
- Partial: result submission already enters a submitting state, disables repeat submits and has retry logic. Server-confirmed persistence and lost-response reconciliation still require staging acceptance tests.

### Phase 10 — Global GUI and mobile refinement
- Mismatch: current source forces a light appearance and still contains emoji/Unicode interface icons. The specified dark design and vector icon system have not been completed.
- Verify: mobile CBT navigation, Previous/Next/Mark for Review safe-area placement, responsive corrections, form/table/modal overflow and full screen-size matrix.

### Phase 11 — Security, regression and deployment
- Existing: server-side API and role checks, Supabase service-role access, private media handling in the current theory challenge flow, and a local regression suite.
- Verify: complete route-by-route authorisation matrix, all new data ownership checks, upload privacy, scheduler idempotency, private Academy resources and the full acceptance checklist on staging.
- Not yet verified: deployed EdgeOne build, real Groq calls, real Cloudinary upload/delivery, web-push delivery, the full scheduled-job behaviour, and browser E2E across target devices.

## 5. Implementation order, dependencies and acceptance gates

The implementation will follow the prompt's phases and use small, independently testable changes:

1. Complete route/component/schema/API tracing; record existing contracts and create baseline regression tests. Establish dark design tokens, shared vector icons and responsive primitives without removing current features.
2. Extend Academy dashboards and progress only after mapping courses/modules/lessons to subjects/topics and defining idempotent progress events.
3. Refactor resource management by resource type; preserve existing assessment, Question Pool, Question Bank, theory and assignment attachment routes.
4. Add Cloudinary through a single server-side upload service. Keep old URLs and Supabase Storage objects readable until each replacement is verified.
5. Implement syllabus structures and student study-plan/session records; retain completed history on regeneration.
6. Build Preparation Centre sub-features over existing attempts, Question Pool and lesson data; keep AI Tutor and AI Review strictly separate.
7. Build automated 7:00 AM WAT Daily Challenge as a separate MCQ challenge model and scheduled server-side process. Reuse the curated question bank and manual challenge coexistence; add validation, idempotency and per-subject failure isolation.
8. Implement the three independent leaderboard views and calculation rules.
9. Deliver dedicated CBT corrections, missed-topic-only AI Review and reliable result submission recovery.
10. Complete remaining visual/accessibility/mobile refinements.
11. Run local test suite, database/security review, staging browser/API acceptance, migration rollback checks and deployment verification.

Each phase is blocked until its tests pass. Schema work must use additive, data-preserving migrations with explicit rollback notes. Production deployment follows staging acceptance only.

## 6. High-risk safeguards

- Never modify or delete existing attempts, attempt answers, quiz questions, question pools, student accounts, Academy programme/resource records or history as part of feature creation.
- Do not reuse the current theory `daily_challenges` table for the new automated MCQ model.
- Do not alter established CBT scoring, attempt eligibility, result release, retake or leaderboard rules except where the prompt specifically requires it and the current rule has been traced.
- Do not grant browser roles unrestricted table access or add broad RLS policies simply to clear linter notices.
- Keep Supabase service-role and Cloudinary secrets server-side.
- Never expose correct answers or unpublished challenge content before the configured release time.
- Treat all AI-generated questions as untrusted until answer keys, calculations, distractors, explanations and syllabus scope pass validation.
- Do not publish a partial daily challenge or fabricate percentages, completion records, readiness predictions or attendance.
- Preserve old asset URLs and private access controls through any Cloudinary migration.

## 7. Immediate next engineering tasks

1. Finish the route-by-route audit of Academy resource CRUD, student progress, authentication, AI, leaderboards, corrections, upload and service-worker paths.
2. Add a baseline acceptance test inventory for the observed behaviour before code changes.
3. Implement the first complete feature slice on this branch, beginning with the global design foundation and Academy model mapping; no change is to be deployed to `main` or production before the relevant gates pass.


## 8. Work completed on the isolated implementation branch (2027-01-02)

The following changes have been committed only to `master-spec-implementation-2027-01-02` and are proposed for review in draft PR #6. They have **not** been deployed to EdgeOne or merged into `main`.

### Phase 1 — Design foundation (partial implementation)
- Added `master-dark-system-v67.css` and loaded it after the existing feature stylesheets.
- Added dark design tokens and common surfaces for administrator, student workspace, CBT, results, Daily Challenge and modal states.
- Added responsive treatments, focus-visible styling and reduced-motion handling.
- Replaced the administrator, student workspace and public homepage menu glyphs with the shared SVG menu icon.
- Added automated checks for the dark design foundation.
- Remaining: icon audit across every functional screen, all desktop/tablet/mobile visual checks, typography/overflow review, and confirmation that existing theme-dependent flows still behave correctly.

### Phase 2 — Academy progress (implementation slice; migration not applied)
- Changed the student Academy API to derive topic completion from student-specific lesson progress, recorded assignment submissions and successfully submitted CBT attempts. It no longer uses the administrator's module-completion flag as a student's completion state.
- Added Current Studying and Up Next selection based on the administrator's topic order.
- Added student progress percentages and per-topic resource completion summaries.
- Added programme-level topic/resource/assigned-CBT metrics and a direct Continue Learning action on the programme page and My Academy overview.
- Replaced the manual “Mark as complete” action with server-validated resource-access events.
- Added idempotent per-student access metadata to an additive migration: `20270102101000_academy_resource_access_tracking_v87.sql`.
- Live-class link access is recorded as access only and is not described as attendance. Video access is not described as proof of full viewing.
- Added Academy progress regression tests.
- **Critical deployment dependency:** the migration has not been applied to any database. The new API fields require the migration. A dedicated staging database and migration rehearsal/rollback validation are required before deployment. Do not apply it directly to production as part of this draft.

### Phase 3 — Interactive Academy flashcard sets (implementation slice)
- Added a dedicated flashcard resource choice to the Academy topic Add Resource menu.
- Added administrator authoring, editing, card insertion/removal and validation for 2–24 front/back cards; content is size-capped and HTML-escaped on display.
- Added a student viewer with flip, previous/next navigation, reviewed-card progress and a final review action.
- Uses the existing published lesson record and article lesson type with a versioned content marker; no new public table, resource-link type or migration is needed for storage.
- Added flashcards_reviewed to the existing access-event constraint and server-side lesson validation. The migration remains unapplied and continues to be a staging-only deployment dependency for the Academy progress work.
- Added qa_master_academy_flashcards_v87.mjs to npm run check.
- Remaining: browser/device acceptance, accessibility review and integration into the separate Preparation Centre flashcard collection.
### Phase 6 — Preparation Centre Mistake Book (implementation slice)
- Added a student-facing Preparation Centre entry to the student workspace navigation.
- Added a Mistake Book API that analyses only the signed-in student's own submitted attempts, bounded to the 20 most recent attempts.
- The API includes only assessments with published/archived results that have been released and have both result display and correction review enabled.
- It respects saved optional-subject choices using the same `questionsForStoredChoice` logic as the released result route. Incorrect and unanswered questions are counted and grouped by subject/topic; absent metadata is shown as Unclassified.
- Each topic group links to the original account-protected result token, where the full correction navigator preserves question options, explanations, passages, diagrams and mathematical rendering. The Mistake Book response itself returns topic counts and result links, not question-answer data.
- Added responsive Preparation Centre/Mistake Book UI and `qa_master_preparation_mistake_book_v87.mjs` to `npm run check`.
- Remaining: connect the separate revision-materials and learner flashcard collection, AI Tutor, study planner/readiness, and study-group/academic-challenge features; browser/device and real-account acceptance are also outstanding.
### Phase 9 — AI Review simplification (implementation slice)
- Replaced the prior AI lesson-generation route with a deterministic missed-topic report from stored answers and question metadata.
- Missing topic metadata is classified as `Unclassified`.
- Simplified the student result interface to show topic/count information only and removed the result-page AI Focus On / lesson-generation path.
- Added an automated regression test for the missed-topic-only response.
- Subject-selection filtering now uses the stored selected-section identity, so AI Review excludes questions from subjects the student did not sit. Legacy submitted attempts retain the historical full-assessment fallback.
- Remaining: full end-to-end tests for private access codes, historical result tokens and legacy results; confirm the separate AI Tutor remains available and unaffected.
- Added a dedicated CBT corrections review interface with one-question-at-a-time navigation, a question navigator, and GREEN/RED/WHITE states for correct, incorrect and unanswered responses. The view reuses the existing passage renderer, rich question-stem/math renderer, answer-option mapping and protected question-image loading route. A regression test is included in `npm run check`.
- Remaining: real-browser checks for long assessments, keyboard navigation, small-screen layouts, private/historical result access and media-loading failure states; confirm the separate AI Tutor remains available and unaffected.
- The new correction navigator's regression test passed in GitHub Actions workflow run #53305839840 on code revision `04faac827a23004eb8d8846827566e7ec1583018` (2027-01-02).

### Verification state
- The full GitHub Actions `npm run check` workflow passed on code revision `608a291c35df8f19b1508e794696ac3d90593cc6` (run #53291354751, 2027-01-02).
- After the CBT corrections navigator was added, the full `npm run check` workflow passed again on code revision `04faac827a23004eb8d8846827566e7ec1583018` (run #53305839840, 2027-01-02), including `qa_master_cbt_corrections_v67.mjs`.
- After the Academy flashcard resource workflow was added, the full `npm run check` workflow passed on code revision `5cb179f7274e0876672a03d4bf2f0109dba87cb3` (run #53307127371, 2027-01-02), including `qa_master_academy_flashcards_v87.mjs`.
- After the Preparation Centre Mistake Book was added, the full `npm run check` workflow passed on code revision `d7caab44d405f3da67ee0d9de62932f72b17d245` (run #53307720519, 2027-01-02), including `qa_master_preparation_mistake_book_v87.mjs`.
- The passing suite included the existing regression tests plus the new dark-system, missed-topic-only AI Review and Academy progress tests. Static syntax checks and smoke/API-route checks passed in that run.
- Browser visual acceptance, real student-account flows, production-like staging API checks, and migration rehearsal/rollback have **not** been performed. The green automated suite is not a substitute for these gates.
- No production data rows were changed. No production migration was applied. No EdgeOne deployment was initiated.

### Remaining master-prompt phases
- Phase 3 remainder: complete the resource form redesign, upload UX and browser acceptance for each resource type.
- Phase 4: central Cloudinary upload/delivery service with private access and backward-compatible asset records.
- Phase 5: administrator syllabus/topic management, AI-assisted import with approval, student planning preferences, timetable, active-time timer, missed-session rescheduling.
- Phase 6 remainder: Preparation Centre revision-materials and learner flashcard collection, AI Tutor integration, study planner/readiness, study groups and academic challenges. Mistake Book is implemented as an initial slice.
- Phase 7: independent automated MCQ Daily Challenge at 7:00 AM Africa/Lagos with Question Bank-first generation, AI fallback, validation, idempotency, logs and history. Keep the existing manual theory challenge intact.
- Phase 8: distinct Daily Challenge, Central Student and Individual CBT leaderboards.
- Phase 9 remainder: staging/browser acceptance for the corrections navigator (including private/historical result access and media-load failure states), plus safe submission reconciliation.
- Phase 10 remainder: complete cross-platform GUI and mobile acceptance at the required widths/orientations.
- Phase 11: staging security/data-integrity tests, migration rollback verification, deployment and live verification.

The draft PR must remain unmerged and the production branch unchanged until the remaining requirements and acceptance gates are satisfied.


### Phase 3 — Resource-management refinement slice (2027-01-02, continued)
- Reworked the Academy topic Add Resource form so each selected type exposes only its relevant inputs:
  - Video lesson: HTTPS video link and duration; title is derived from the link host.
  - Live class: HTTPS meeting link and platform selection (WhatsApp, Telegram, Zoom, Google Meet or Other); the selected platform is retained in the existing lesson description field for compatibility.
  - Document/learning material: title, short description and HTTPS resource URL. Direct device upload remains pending the Cloudinary upload service in Phase 4.
  - Reading/article: title, description, content, optional supporting links and optional linked CBT.
  - Flashcards continue to use their existing separate editor.
- Added server-side type validation so invalid or irrelevant fields do not create malformed lesson records. Video resources require a valid HTTPS URL and duration; live resources require a valid HTTPS URL and approved platform; document resources require a title and HTTPS resource URL. Type-specific content and links are normalised before persistence.
- Changed Question Pool assignment to a one-pool-at-a-time selector. The topic list is filtered to the selected pool, and topic labels carry their owning pool identity. Existing assignment records are retained; this update does not migrate or delete them.
- Added QA assertions for pool-specific topic visibility, type-dependent form controls, and server-side validation; updated the legacy pool-selection assertion to match the contextual picker.
- Verification: full GitHub Actions `npm run check` passed on code revision `957a6b1f49b6554d4dee36fe2277efbc2783ba73` (run #53312479528, 2027-01-02). This included the existing Academy resource regressions plus the revised type/pool assertions.
- Remaining for Phase 3: actual direct-from-device document upload through the central Cloudinary service; browser-based administrator/student workflow checks; and accessibility/device acceptance.

### Updated implementation state
- The separate AI Tutor now has its own protected student API/UI regression coverage (`qa_master_preparation_ai_tutor_v87.mjs`); it remains separate from the missed-topic-only AI Review. Full real-account and model-provider acceptance is still outstanding.
- The current resource-management patch remains on the isolated draft branch. It has not been deployed to EdgeOne or merged to `main`.


### Phase 4 — Cloudinary Academy resource upload and protected delivery slice (2027-01-02, continued)
- Added an administrator-only multipart upload endpoint for topic learning materials. Cloudinary credentials are read only from EdgeOne server environment variables: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`. No secret is placed in browser code.
- Added file-type and size validation for PDF, Word, Excel, PowerPoint, TXT, JPG, PNG, WebP and GIF. Images are limited to 8 MB; documents are limited to 20 MB.
- Uploads use Cloudinary's `authenticated` delivery type. Server-side upload signatures are generated from the signed upload parameters; asset metadata is stored in the new `gb_academy_media_assets` table.
- Added upload request UUIDs and a unique database constraint so a retry after a lost network response reuses an already-recorded upload rather than creating a duplicate. Lesson creation is also retry-safe when the Cloudinary asset was attached but the response was lost.
- Added rollback compensation: when Cloudinary accepts a file but the metadata insert fails, the API attempts to delete the just-uploaded asset. The database keeps auditable `pending`, `attached`, `orphaned` and `deleted` states; deleting a lesson/topic marks the metadata orphaned rather than silently discarding the record or remote file.
- The administrator Add Resource form now supports direct document/image upload or an external HTTPS fallback. Existing external resource URLs are preserved. Uploaded assets are bound to their topic and lesson only after the lesson record has been saved.
- Student Academy data exposes only an app-local download endpoint and asset ID—not the Cloudinary download URL. When a student requests a file, the server validates the student's session again, verifies the attached lesson/topic/course, checks programme subscription/private-programme access and subject restrictions, then streams the authenticated Cloudinary response through the server with private/no-store headers. The browser sends the student's session header and saves the file as a download. This prevents copying a Cloudinary URL from the page and using it outside the signed-in student route.
- Added the additive migration `20270102111500_academy_cloudinary_media_assets_v88.sql`, with an RLS-protected metadata table, service-role-only access, unique Cloudinary IDs/upload request IDs, indexes and orphan-state trigger. It remains unapplied.
- Added QA coverage in `qa_master_cloudinary_media_v88.mjs` and included it in `npm run check`.
- Verification: full GitHub Actions `npm run check` passed on revision `051fa7ac7b94af18e6fdf8baf13786e90c1c25c7` (run #53314210724, 2027-01-02), including authenticated upload, idempotency, protected student streaming and access re-check assertions.
- Cloudinary implementation is still a code-level slice, not a verified live integration. Actual upload/download must be tested in a dedicated staging environment after the three EdgeOne secrets are configured and both additive migrations are rehearsed. Programme/course cover art, CBT question media, existing legacy asset migration, remote orphan cleanup and complete cross-device browser checks remain outstanding.
- Cloudinary delivery design reference: official docs explain authenticated asset delivery and the time-limited private-download API, including the fact that those download URLs are not CDN-cached; the current implementation therefore does not return or embed the signed Cloudinary URL in student page data and instead streams through the protected server route.

### Updated Phase 4 release prerequisites
- Configure the three Cloudinary secrets in EdgeOne's environment/secret manager; do not commit or transmit the API secret in source code or chat.
- Apply migrations only to an isolated staging database after backup, then test forward migration, rollback strategy, RLS/service-role access, upload retry, lost-response lesson-save retry, authenticated download denial for expired/private/unassigned students, and orphan handling.
- Verify file types and sizes, Cloudinary delivery failures, interrupted uploads, mobile download behavior and the existing external-HTTPS resource fallback in real browsers before any production rollout.
