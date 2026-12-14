# Release 65.9.1 — Administrator bootstrap repair

## What changed
- The admin dashboard no longer downloads every CBT question or every Question Pool question-count row on initial startup.
- CBT question counts come from the existing `gb_admin_bootstrap_counts()` Supabase RPC.
- Full CBT question content is fetched only when an administrator opens a specific CBT's Question Builder or Edit Quiz form.
- The builder provides a loading state and retry action if the selected CBT's question list cannot be fetched.

## Preserved
- No questions, answers, passages, CBTs, student attempts, Question Pools, libraries, memberships or student records are deleted or rewritten.
- Question Bank content, submitted attempts, quiz sections, library memberships, Question Pool topics and question counts remain available.
- Existing CBT access rules and student access restrictions are unchanged.

## Database and deployment
- No SQL migration is required. The existing `gb_admin_bootstrap_counts()` function from migration `20261212033713_gb_admin_bootstrap_count_summaries` is used.
- Deploy the complete `main` branch to EdgeOne, including the updated `app.js` and `edge-functions/api/index.js`.
- Release version: `65.9.1`.
- The new administrator bootstrap regression test runs through `npm run check`.
