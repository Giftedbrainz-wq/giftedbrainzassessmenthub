# Gifted Brainz Assessment Hub v65.9.7 — Native Programme Workspace and Short Links

## Programme entry
- Shared programme links now open programme details inside the normal Student Workspace rather than the separate public catalogue shell.
- Signed-out visitors see a guest Student Workspace preview with the familiar student sidebar, programme details, available free public subjects and a Continue with Google action.
- Paid subjects and private programme content remain protected before authentication and access confirmation.
- After Google sign-in, students return to the same programme overview within their authenticated Student Workspace.
- Existing password, private-programme, payment, subscription and subject-access checks remain in the Student Workspace.
- Academy programme cards open the same Student Workspace programme overview.
- Administrator programme preview remains available.

## Short links
- New copied programme links use `?p=<10-character-code>` rather than exposing the full programme ID in the URL.
- The code is deterministically derived from the existing programme ID and resolved against the published Academy catalogue. No database migration or programme-record change is required.
- Existing `?programme=<id>` links continue to work.

## Verification
- Regression tests cover guest and authenticated programme routing, details-first behaviour, paid/private access protection, compact link generation and legacy-link compatibility.
