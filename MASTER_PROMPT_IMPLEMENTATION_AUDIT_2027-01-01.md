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
