# Gifted Brainz Assessment Hub — master prompt implementation audit

Audit date: 1 January 2027  
Repository: `Giftedbrainz-wq/giftedbrainzassessmenthub`  
Default branch: `main`  
Audited main commit: `1b58434560bf37d04972ac34588d76a309ee44f4`  
Working branch: `master-prompt-phase-1-ci-repair`

## 1. Scope and safety boundary

This is an enhancement of the existing Gifted Brainz Assessment Hub. The master prompt must be implemented against the existing application and data model; it must not be treated as a request to create a disconnected replacement.

The audit inspected the GitHub repository tree and key application/API files, the Supabase project metadata, public-table inventory, migration history, storage buckets and the latest GitHub Actions run. The live site could not be independently rendered in this audit, so deployed UI behaviour is not claimed as verified.

No production table, student record, assessment, migration history, storage object, account, or deployment setting was changed during this audit. The v86 SQL migration added on the working branch has **not** been applied to Supabase.

## 2. Verified baseline

### Application architecture

- Static application entry point: `index.html`.
- Main application/admin logic: `app.js` (approximately 632 KB).
- Student workspace: `student-workspace-v59.js` (approximately 94 KB).
- Shared server API: `edge-functions/api/index.js` (approximately 526 KB), deployed as an EdgeOne request handler.
- Styling is layered across `styles.css` and numerous feature/version stylesheets.
- GitHub Actions runs `npm run check` on pushes and pull requests to `main`; the workflow uses Node.js 24.
- The repository README identifies `main` as the canonical deployment branch. This audit does not change that branch.

### Connected Supabase project and data

Project: `Gifted Brainz CBT website` (`eetyykmryavghpxjlpsr`), reported by Supabase as `ACTIVE_HEALTHY`.

The connected database inventory reported:

| Existing data | Rows |
|---|---:|
| CBT quizzes | 210 |
| Questions | 16,381 |
| Assessment attempts | 6,291 |
| Attempt answers | 123,785 |
| Academy programmes | 2 |
| Academy subjects/courses | 15 |
| Academy topics/modules | 44 |
| Academy lessons/resources | 26 |
| Academy programme resource links | 16 |
| Question Pools | 5 |
| Question Pool topics | 79 |
| Written-response Daily Challenges | 18 |
| Written-response Daily Challenge submissions | 100 |
| Student accounts | 229 |

The listed core application tables have Row Level Security enabled. Assessment questions, attempts, answer rows, Academy relationships and student records are populated production data; all migrations must preserve their relationships.

### Existing feature foundations

| Feature area | What is already present | What remains to be verified or built |
|---|---|---|
| Academy | Programme, subject/course, topic/module, lesson/resource, enrolment, lesson progress, programme access and subject allowlist tables; student programme/subject/topic/resource pages; server-side programme access checks. | Programme-specific dashboard metrics, student-level topic sequencing, reliable resource-access events and the specified Current Studying / Up Next progression. |
| Academy resources | Resource linking and topic-specific Question Pool assignment are present. Recent v82–v85 migrations address selecting a pool topic. | Verify every resource type end-to-end and simplify the form to show only relevant fields. Do not replace existing assignment/CBT attachment flows. |
| Question Bank and CBT | Existing question repository, CBT engine, attempt records, answer rows, result processing and server routes. | Reuse these for the automated CBT Daily Challenge and all revision tools. |
| Daily Challenge | Existing manual written-response challenge workflow, including prompt, official answer, rubric, scheduled release, text/image submissions, AI/manual grading and private result tokens. | This is not the requested exam-and-subject multiple-choice CBT challenge. Implement that as a separate model and workflow; retain the written-response feature. |
| Leaderboards | An individual published-CBT `leaderboard` API route exists. | Verify current individual leaderboard UI/rules; implement and keep separate the Daily Challenge CBT leaderboard and central average-CBT leaderboard. |
| AI Review | A private, result-token/device-protected `attempt-ai-review` server route exists and uses stored missed answers. | Current route calls an LLM to produce a narrative review. Change it to deterministic missed-topic counts only; show missing topic metadata as Unclassified. |
| Corrections | Server result payload already carries original question text/options, the student's answer, correct answer, explanation, and passage content; image availability is also represented. | Verify actual UI handling for diagrams/media, then provide the dedicated read-only navigator with green/red/white states. |
| AI study help | Existing study-AI routes and formatting support exist. | A scoped AI Tutor teaching workflow is not established by the inspected source. Do not conflate it with AI Review. |
| Study Planner, Mistake Book and flashcards | No complete feature/API implementation was identified in the inspected application files. | Build these using existing quiz/attempt/question and Academy metadata rather than creating duplicate question repositories. |
| Groups and academic challenges | Student group and membership tables exist. | Verify administration, enrolment, privacy and competition scoring; the current inventory is not evidence of a complete competition workflow. |
| Media storage | Supabase Storage currently has a public `challenge_media` bucket and a private `daily_answer_images` bucket. Existing challenge media upload uses Supabase Storage. | No Cloudinary integration was found. Add a central server-side Cloudinary service while maintaining old Supabase URLs and private access. |
| Visual system | A sizeable existing design system and responsive CSS/QA files exist. Main stylesheet tokens currently describe a light navy/white/gold interface. | The master prompt requests a consistent dark foundation. Implement shared tokens and migrate screens deliberately; test mobile layouts rather than applying a single overriding stylesheet. |

### Daily Challenge scheduling

The current written-response Daily Challenge must remain intact. The inspected database did not report `pg_cron`, `pg_net`, a `cron` schema, or an existing Supabase Edge Function. The inspected API/frontend also did not contain a server-side 7:00 AM generator for every enabled examination/subject pair.

The new CBT Daily Challenge therefore needs its own persistent challenge identity keyed by examination, subject and Africa/Lagos local date; immutable question snapshots; uniqueness constraints; generation/validation/publication logs; and a server-side scheduler. The scheduler technology must be chosen only after confirming the available EdgeOne scheduling capability or deliberately enabling and securing a supported Supabase scheduling route. Do not emulate a server scheduler with a browser timer.

## 3. CI issue found and repair staged

The latest run on the audited `main` commit failed before the full regression suite could proceed:

- Workflow run: [49828102044](https://github.com/Giftedbrainz-wq/giftedbrainzassessmenthub/actions/runs/49828102044)
- Failure: `qa_academy_programme_pricing_v86.mjs` reads a migration file that is absent from `main`: `supabase/migrations/20261216144530_academy_programme_price_and_activation_edit_v86.sql`.
- The preceding commit's verification run succeeded.

The working branch restores that migration. Its intended behaviour is to preserve old plan versions and historical subscriptions/payments when an Academy programme's price or activation term changes, and create a new versioned plan for new enrolments. When a programme becomes free, the current programme plan link is cleared while the old plan and its historical entitlement remain intact. It must not delete or rewrite subscriptions/payments.

**Important:** the migration is staged in Git only. It still requires review and execution against an isolated/test database, including checks that students on old active subscriptions retain access, before any production migration is considered. The repository's existing static regression test is not a substitute for database-level integration tests.

## 4. Recommended delivery sequence

1. **Baseline and design foundation:** restore green CI; establish shared dark design tokens/components; test representative student and admin screens without changing workflows.
2. **Academy progress:** add programme dashboards and student-specific progress/events; preserve the administrator's topic order and historical progress.
3. **Resource management:** simplify type-dependent forms; verify document uploads, videos/live links, CBT attachments, assignments, flashcards and pool-topic selection.
4. **Cloudinary:** central secure server-side upload service, metadata, signed/private delivery, retry/replacement and backward-compatible Supabase Storage reads.
5. **Study Planner:** administrator-approved exam/subject/topic catalogue, safe syllabus parsing, individual timetable, active-time session tracking and missed-session rescheduling.
6. **Preparation Centre:** Mistake Book backed by verified incorrect attempts; approved flashcards; AI Tutor; revision materials; evidence-based readiness; authorised groups/challenges.
7. **Automated CBT Daily Challenge:** question-bank-first selection, AI fallback only for shortages, validation, immutable exam/subject/date challenge, 7:00 AM Africa/Lagos release, retries and logs. Retain the existing manual written-response challenge.
8. **Three leaderboards:** separate daily CBT challenge, central average eligible CBT and individual CBT rankings, with server-side calculations and privacy rules.
9. **CBT reliability and review:** missed-topic-only AI Review, dedicated read-only corrections, safe submit/retry and result integrity.
10. **Global UI/mobile refinement:** complete the dark design consistently; test 320, 360, 375, 390 and 430 px, tablet and desktop, portrait and landscape.
11. **Regression/security/deployment:** migration testing, RLS/permissions, scheduler failure tests, storage security, CBT and historical-result regression, then document deployment settings.

## 5. Non-negotiable implementation safeguards

- Keep new work on feature branches and use reviewable pull requests.
- Do not apply an untested migration to production.
- Do not delete or rebuild production data, questions, results, subscriptions, payment history, or historical challenges.
- Reuse the existing CBT engine, question bank, result logic, Academy access controls and resource attachment workflows.
- Keep the three leaderboard calculations/history separate.
- Do not describe a resource click as watching a video or attending a live class.
- Do not publish AI-generated questions or flashcards before validation/administrator approval where required.
- Every privileged action must be checked server-side; never expose privileged keys in browser code.
- A green static CI run does not establish that production data paths, mobile UI, scheduled jobs or Cloudinary delivery work. Add integration and end-to-end tests for those behaviours.

## 6. Current branch status

Branch: `master-prompt-phase-1-ci-repair`

This branch is intended to repair the missing v86 migration and retain this audit as the implementation baseline. It is not merged into `main`, the migration is not applied to the connected production database, and the requested feature phases are not represented as completed merely because they are documented here.


## 7. Implementation update — 2 January 2027

### Phase 1 — shared dark design foundation

A shared design foundation has been added in `global-dark-foundation-v87.css` and loaded after the existing feature styles. The layer provides a near-black page foundation, dark navy surfaces, muted text, gold primary actions, and restrained blue, green, purple and amber status accents. It covers the existing administrator shell, public/student workspace, Academy and CBT/result surfaces; it does not replace the existing components or their event handlers.

The responsive/accessibility layer retains the existing page structure, includes narrow-screen adjustments, visible keyboard focus and reduced-motion support. Static regression checks are in `qa_global_dark_foundation_v87.mjs`.

### Phase 2 — Academy student progress and learning sequence

The `student-academy` API now separates administrator completion metadata from each learner's own progress:

- `adminIsCompleted`, `adminCompletedAt` and `adminCompletedBy` preserve the administrator's topic flag for administrative reference.
- `studentCompleted` and the student-facing `is_completed` are computed from records tied to the authenticated student's ID.
- Lesson completion, live-class link access, submitted Academy assignments, submitted programme CBT assessments and submitted Theory Question work contribute to the progress calculation.
- The programme and subject views display topic completion percentages, activity counts, **Current Studying** and **Up Next**. The main student dashboard's Continue Learning action now opens the current topic rather than dropping the learner at the top of the course.
- Programme subjects follow their existing creation sequence (oldest first), while topics and lessons follow their administrator-defined sort order. The current schema has no subject-level `sort_order` field, so a dedicated administrator-controlled subject reorder field remains a future enhancement.
- Clicking a published video or document link records resource access through the authenticated server route. A live-class link records only `in_progress` link access; the interface explicitly says this is not attendance. The server does not allow a live link to be promoted to completed by the manual content-completion action.
- Question Bank and Question Pool resources are included in the visible progress denominator as currently untracked activities. A topic containing either is not marked complete merely because its other activities are complete. These two resource types need student-linked activity records before they can be counted as completed.

This phase does not claim to track video watch duration, live-class attendance, or Question Bank/Question Pool activity completion. It records a student opening a link and explicit lesson/assignment/assessment submission events. The app should continue to present those distinctions plainly.

### Phase 2 validation and safety

- Added `qa_academy_student_topic_progress_v88.mjs` to the full `npm run check` workflow.
- Added `academy-progress-v88.css` and loaded it after the shared dark foundation.
- Refreshed the `app.js` and `student-workspace-v59.js` cache keys for this branch's updated bundles.
- No production database migration, Supabase data mutation, student record mutation or deployment has been performed for this phase.
- The new Academy progress path uses the existing student/lesson progress, assignments/submissions, CBT attempts and Daily Challenge submission records. The v86 plan-version migration remains un-applied.

The full GitHub Actions verification suite passed on current branch head `769ff6cea1c991adf828a671be04a57ed28d3379` in run [53219027833](https://github.com/Giftedbrainz-wq/giftedbrainzassessmenthub/actions/runs/53219027833). This included the new Academy progress and resource-access regression checks as well as the existing application suite. Static QA does not replace browser-based acceptance using at least one student with incomplete work, one with submitted work, an untracked Question Pool/Question Bank topic, and a live-class link; those manual browser scenarios remain outstanding.

### Remaining priority gaps

1. Add student-linked Question Pool practice and Question Bank answer records so those activities can participate in progress.
2. Add an administrator-controlled subject sequence field/editor rather than relying on programme subject creation order.
3. Add reliable media access/preview handling and the Cloudinary upload/migration compatibility layer.
4. Implement Study Planner and the wider Preparation Centre (Mistake Book, flashcards, AI Tutor and readiness indicators).
5. Implement the separate exam-and-subject multiple-choice Daily Challenge generator and the three distinct leaderboard calculations. Preserve the existing written-response Daily Challenge.
6. Continue the remaining quality/security/mobile acceptance work, then prepare a reviewed deployment plan.


### Phase 3 — Academy resource authoring and flashcard sets (v89)

The existing Academy resource flow has been extended rather than replaced.

- The Add Resource menu now includes Flashcard Sets.
- Administrators can create, edit, approve and archive sets. Each set carries examination, subject and topic metadata; cards hold a front, back, optional explanation and display order.
- The database save function commits the set and its card changes together. Existing card identifiers are retained when cards are edited; card rows removed from the submitted set are deleted only from that set.
- A flashcard set can be linked only when it is approved and its subject and topic match the selected Academy subject and topic. This validation is performed in the database function, not only in the browser.
- Students see only approved sets delivered through the authenticated Academy route. They can study the cards in the topic view, flip the question/answer, move through the set and read an optional explanation.
- Flashcards are counted among the topic's untracked resources until the dedicated student review/progress phase adds student-linked card activity.
- Existing CBT, Assignment, Question Pool and Theory Question selections remain in the Add Resource flow.
- Lesson editing is now type-dependent: video lessons expose a URL and duration; live classes expose a URL and platform; documents expose an HTTPS resource URL; reading resources expose their content and optional CBT knowledge check. Irrelevant fields are hidden and the API clears irrelevant values when saving.
- Live-class platform is stored on the Academy lesson and shown in the student lesson list.

This phase deliberately does not claim file uploads from the device. Document lessons still accept HTTPS links. The next Cloudinary phase must add secure server-side upload, metadata, replacement/cleanup and authenticated short-lived delivery while preserving old external and Supabase Storage URLs.

### Phase 3 validation and safety

- Added academy-flashcards-v89.css and refreshed the app bundle cache key.
- Added qa_academy_flashcards_v89.mjs to the full npm run check workflow.
- Added RELEASE_NOTES_v89.0.0_ACADEMY_FLASHCARD_RESOURCES.md.
- The migration is staged in the feature branch only. The connected production database has not been changed.
- The v89 migration still requires isolated database-branch validation before any production application. It creates two flashcard tables, enables RLS, revokes browser-role privileges, grants the server role the necessary access, and extends the programme-resource RPC. The new server endpoints perform administrator/student session checks.
- The feature branch remains a draft PR to main; it is not deployed.

