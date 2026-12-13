# Release 65.8.7 — Academy subject access enforcement

## Security and access control
- Enforce per-student Academy subject allowlists in the student Academy catalogue, subject Question Bank, Question Bank answer endpoint, course enrolment, lesson completion and assignment submission.
- Enforce the same allowlist for subject-linked CBT assessments and Question Pools, including direct-open and session-start flows.
- Filter programme-linked CBT and Question Pool resources from the student resource catalogue when their subject assignment is outside the student's permitted list.
- Preserve standalone CBT rules; CBT exam assignment and Academy subject restriction remain separate controls.

## Quality checks
- Expand the Academy subject-access regression test to cover resource catalogue filtering, shared programme-resource gating and both Question Bank routes.
- Run authentication, error handling, API smoke and English-import UX regression suites as part of npm run check.
- Add a GitHub Actions workflow that runs the complete check suite for pushes and pull requests targeting main.

## Deployment note
Deploy the complete main branch to EdgeOne so the updated API and application are released together. Confirm the Supabase migration 20261213172935_academy_student_subject_allowlist_v69.sql is applied before testing student restrictions.
