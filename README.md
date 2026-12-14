# Gifted Brainz Assessment Hub — v65.9.1

## Release 65.9.1 — administrator bootstrap repair

- The admin dashboard now uses the existing `gb_admin_bootstrap_counts()` summary RPC instead of downloading all CBT question content and every Question Pool question-count row during startup.
- Full CBT question content loads only when an administrator opens that CBT's Question Builder or Edit Quiz form.
- Existing question counts, Question Bank content, attempts, quiz sections, libraries, memberships and Question Pool topics are preserved.
- No database migration is required.
- Add administrator bootstrap and lazy question-loading regression coverage.

## Release 65.9.0 — shareable Academy programme entry

- Add a **Copy share link** action to each published Academy programme in the administrator workspace.
- Open shared programme links directly on that programme's detail page, including when opened in a browser with an administrator session.
- Keep the shared programme context through student sign-in and email registration verification, returning the learner to the programme instead of the general dashboard.
- Make registration/sign-in entry clear on public and private programme detail pages.
- Replace emoji-style navigation arrows in the application with plain arrow symbols.
- Add Academy share-link regression checks to `npm run check`.
- No new database migration is required for this release.



**Canonical branch: `main`.** EdgeOne should deploy `main` only. The v58-preview line has been consolidated into main; archived branches are not deployment targets.

## Release 65.8.9 — topic-specific Question Bank and native Academy emoji

- Filter topic-assigned Question Bank questions by the selected Academy topic in both question retrieval and answer validation.
- Render the administrator-selected subject emoji on the student programme subject card.
- Use native colourful emoji characters across Academy student navigation and resource actions.
- Update bundle cache versions and regression tests.

## Release 65.8.7 — Academy subject access enforcement and verification

- Enforce individual student Academy subject allowlists in the Academy catalogue, subject Question Bank, Question Bank answer route, course enrolment, lesson completion and assignment submission.
- Apply the same subject-level access check to subject-linked CBT assessments and Question Pools, including direct-open and session routes.
- Filter programme-linked assessments and Question Pools from the student resource catalogue when they are assigned only to subjects outside the student's allowed list.
- Keep standalone CBT access and CBT assessment assignment controls separate from Academy subject restrictions.
- Correct the release metadata and make the full local regression suite part of `npm run check`.
- Add a GitHub Actions verification workflow for pushes and pull requests to `main`.

## Release 65.8.2 — Academy clarity, gold branding and restrained loading

- Simplified Academy navigation: programme pages show the programme introduction and subjects; subject pages focus on topics; topic pages focus on their learning resources.
- Kept existing subject-wide assigned resources accessible through a compact additional-resources entry rather than moving any resource to an arbitrary topic.
- Reorganised and retained grouped administrator programme actions, including a student-facing preview path.
- Replaced Academy management pictograms and legacy lesson glyphs with the shared outlined SVG icon family.
- Extended the Gifted Brainz gold accent across primary actions and active navigation while preserving the navy/white identity.
- Removed duplicate loading indicators from Academy, Question Pools, CBT Library, student dashboard and administrator data sections. Each section uses one small spinner with “Loading...” when it genuinely needs to wait.
- No new database migration was required. Existing programme, subject, topic, resource and entitlement records were preserved.

## Release 65.8.3 — application-wide gold navigation accents

- Extend the Gifted Brainz gold accent to the administrator navigation, active sidebar item, reporting tabs, student/admin tabs and workspace brand labels.
- Maintain navy and white as the foundation and use gold as a restrained highlight.
- Refresh the Academy refinement stylesheet cache version so the new gold accents load in browsers.
- Standardise question-diagram and question-analytics loading with the same small spinner and plain “Loading...” label.

## Release 65.8.4 — fully unified loading labels

- Replace the remaining question-diagram and result-review placeholders with the small rotating spinner and plain “Loading...” label.
- Replace the question-analytics loading notice with the same in-page spinner.
- Keep all previous Academy hierarchy, gold branding, outlined icons and duplicate-loading prevention.

## Current application

The mainline contains the upgraded public homepage, central loading experience, redesigned student workspace, student management, Academy LMS, engagement and operations tools, intelligence centre, global feedback, SVG icon system, examination and question-bank workflows, CBT libraries, question pools, study mode, and existing administrator features.

## Current UI and Academy experience (v65.9.1)

The current `main` release uses a unified small circular spinner with the label **Loading...**, shown only for operations that genuinely need to wait. The Academy student experience is organised into separate programme, subject, topic and resource pages. The administrator programme toolbar groups programme settings, learning content and student access, with a student-facing preview and a copyable direct share link for each published programme. Refined Gifted Brainz gold accents and outlined SVG icons are used alongside the navy-and-white brand palette.

## Academy programme model

The Academy is organised as programmes → subjects → topics → learning resources. The administrator creates programmes, chooses public or private access, adds subjects, then adds topics and resources under each topic. Subject duration is not required. Topic completion is controlled by the administrator and shown to students as read-only programme progress.

An administrator can optionally restrict an individual student's Academy access to a selected list of published subjects. When the restriction is active, the selection is enforced server-side for Academy browsing, the subject Question Bank, linked CBT assessments and Question Pools, lesson completion and assignment submission. Turning the restriction off restores the student's normal programme/subscription-based access. CBT assessment access rules remain separate.\n\nPrivate programmes have a programme-specific NGN price and subscription term. A student requests access through the student portal; the existing payment operations workflow records offline bank-transfer, cash or POS requests as pending. Access is activated only after an administrator verifies the payment, or immediately for a zero-value complimentary/scholarship grant. Renewal preserves the unused active term, and expired subscriptions no longer grant access. Existing progress and results are retained.

Programme entitlements can include CBT assessments, Question Pools and the programme Question Bank. Programme-linked content is checked server-side on catalogue, direct-open and session-start routes. When one assessment or Question Pool is linked to both public and private programmes, the published private-programme link takes precedence: a student must have an active subscription to at least one of the linked private programmes. Public programme links cannot bypass that restriction. Public-programme links alone do not override a resource's own standalone private access setting; only an active subscription to a linked private programme can override it. An examination successfully started while programme access was active can still be submitted if the subscription expires during that attempt. The standalone public CBT catalogue continues to show published public CBTs that are not restricted by an inaccessible private programme. The CBT Library remains available as a standalone collection for direct/shared library links and is not assigned as a programme resource. Programme-linked resources are individual CBT assessments, Question Pools and the Question Bank. Library items that are also linked to a private programme are filtered by programme access, and the direct CBT route rechecks the programme entitlement.

The deployed schema migrations for this model are:
- `supabase/migrations/20261212182435_academy_programme_v65.sql`
- `supabase/migrations/20261212194047_academy_programme_entitlement_ids_text_v66.sql`
- `supabase/migrations/20261212195122_academy_plan_entitlement_text_cast_v67.sql`
- `supabase/migrations/20261212122252_gb_student_email_verification_v63.sql` (student email verification)

Migration v66 stores entitlement resource identifiers as text so human-readable programme IDs can share the entitlement table with UUID-backed assessments, subjects and Question Pools. Migration v67 keeps the existing paid-plan editor compatible by explicitly converting UUID resource IDs to text.

## Student authentication

- Students can sign in with Google or a registered email address and password.
- Google sign-in is independent. Students using Google are not asked to create or enter a separate Gifted Brainz password.
- New email/password accounts use a six-digit email verification code before the student session is created.
- Verification emails are sent through the configured Resend service using the sender name “Gifted Brainz Tutorial”. Students can request a resend, subject to rate limits.
- Verification codes expire after 10 minutes, and failed verification attempts are limited.
- Students can request a password-reset email and set a new password through the secure reset flow.
- Passwords are hashed server-side. Raw passwords are never stored.
- Student-facing failures use a consistent message asking the student to contact the administrator. Hosting, deployment and backend diagnostics are not displayed to students.

## Loading and failure handling

Page-level loading is reserved for true entry and critical transitions, including application/admin entry, student sign-in and dashboard entry, and examination start or submission. Section changes use a compact indicator only for selected data-loading routes. User-triggered actions use a spinner on the initiating control. Background prefetches and silent refreshes do not display loading UI. Loading text stays brief and static rather than cycling through descriptions of every internal request. If critical files fail to load or startup does not complete, students see a simple retry action and are asked to contact the administrator. The student interface never asks learners to inspect EdgeOne or technical settings.

## Deployment requirements

1. Use the repository's `main` branch in EdgeOne.
2. Deploy the full static application and `edge-functions/api/index.js` together from the same main commit.
3. Retain the existing server-side environment values, including `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (or legacy service-role alias), `SESSION_SECRET`, `ADMIN_PASSWORD`, and `GOOGLE_CLIENT_ID`. Keep `RESEND_API_KEY` and `RESEND_FROM_EMAIL` configured for password reset emails and other platform notifications.
4. Retain the existing database schema, student password-hashing RPC and application integrations. Confirm that the Academy resource-assignment, Academy course-icon and per-student Academy subject-allowlist migrations are applied: `20261213145159_academy_topic_resource_assignment.sql`, `20261213165207_academy_course_icon_emoji_v68.sql` and `20261213172935_academy_student_subject_allowlist_v69.sql`. The student password reset columns are added by `supabase/migrations/20261212144829_gb_student_password_reset_v64.sql` (applied to the connected Gifted Brainz Supabase project). Keep the active student email-verification table and six-digit verification workflow introduced by migration `20261212122252_gb_student_email_verification_v63.sql`; do not disable the verification-code API routes.
5. Do not use `v58-preview` or feature/backup branches as EdgeOne deployment targets.

## Verification

Run `npm run check` to execute syntax checks and the full local regression suite, including authentication, error handling, API smoke tests, Academy navigation, Academy subject-access enforcement and the English-import UX tests. GitHub Actions runs the same suite for pushes and pull requests targeting `main`.

A live EdgeOne browser test is still required to confirm the published version.


## 65.9.2 — Academy access and interface cleanup

- Programme visibility is independent of payment: private programmes may be free or paid, and public programmes may also carry an optional price.
- Private programmes may be protected by an optional password; password hashes remain server-side.
- Student programme subject rows use a full-width list and show each subject description plus its topic and resource counts, with a simple SVG navigation indicator.
- Directional arrow characters have been removed from application labels and navigation copy; Previous and Next actions remain clearly labelled.
