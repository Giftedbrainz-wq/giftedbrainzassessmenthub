65.9.2 — Academy access and arrow cleanup

## Programme access

- Public/private controls catalogue visibility independently of pricing.
- Programme price is optional. A non-zero price independently triggers the subscription/payment flow and requires a subscription duration.
- Private programmes can optionally have an access password. Password hashes and salts remain server-side; students confirm access after signing in.
- Existing paid programme history remains protected by the existing plan and payment-record safeguards.

## Student Academy presentation

- Programme subjects appear as full-width, single-column rows.
- Each subject row includes its title, description, topic count, resource count, and a simple SVG navigation indicator. Arrow emojis are not used for that indicator.

## Interface cleanup

- Directional arrow characters have been removed from portal buttons, student dashboard labels, admin navigation copy, assessment pagination, and Daily Challenge controls.
- Previous/Next actions remain available as plain text labels.
- The outdated regression assertion that required arrow emojis has been replaced with checks for the SVG indicator and the updated subject-row content.

## Release

- Application version: `65.9.2`
- Database migration `20261214091141_academy_visibility_pricing_password_access_v73` is already applied to the connected Supabase project.
