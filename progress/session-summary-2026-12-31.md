# ticketConfig session summary — December 31, 2026

## Approved direction

- Build the MVP in sequential batches using React, TypeScript and Vite; Cloudflare Workers and static assets; Supabase PostgreSQL and Auth; a GitHub App; MCP; Cloudflare AI; and Resend, targeting the free tiers.
- Preserve root `index.html` as the authoritative V0.1 visual and workflow reference. The only additional approved user-facing feature is a Docs/User Guide page. Keep Cloudflare Access enabled and the deployment private; do not activate paid services without authorization.
- Cloudflare AI replaces the originally proposed Groq integration. The account ID and API token exist as GitHub secrets; runtime integration and validation are future work.
- Batch 002 acceptance was revised and closed as the database and authentication foundation. Application-level authentication and persistence verification are deferred to Batches 005–006, when the prototype is converted and connected.

## Completed and validated

- **Batch 001:** development directories, locked dependencies, TypeScript, linting, formatting, tests, CI, environment templates, integration checks and this repository's development register. The original prototype is preserved. Cloudflare's Git build uses `npm ci && npm run build`; the production deployment served one asset from `public/`. Access is enabled, preview URLs are disabled, and the owner confirmed authenticated delivery.
- **Batch 002:** applied Supabase migrations for projects, batches, tickets, assignments and activity records, with ownership, row-level security and cross-project constraints. Implemented browser auth/session helpers and server token verification. Local and live two-user tests verified sign-in, refresh, isolation and unauthorized access prevention. UI integration is not yet implemented.
- **Batch 003:** deployed the authenticated Cloudflare Worker API and shared command layer. Database commands enforce per-project sequential numbering, ticket and batch operations, backlog movement, completion and later-batch locking. Completed batches are immutable; deleting an unfinished batch returns tickets to the backlog. Direct writes that bypass those rules are restricted.
- **Validation:** local checks and GitHub CI passed; authenticated production API tests passed through Cloudflare Access and Supabase Auth, including user isolation and 12 concurrent ticket creations. Temporary test users and data were removed. Read-only Supabase Auth and Resend credential checks passed; actual email delivery remains unverified.
- **Access incident:** a short-lived Cloudflare Access token appeared in diagnostic tool output during testing. The owner subsequently confirmed revoking the application's existing tokens. The Access policy was not removed.

## Current state and next work

The deployed interface remains the interactive prototype with simulated data; it is not connected to Supabase or the API. Activity records are not a tamper-proof audit trail. The database command functions are intentionally executable by authenticated users as security-definer functions; ownership and validation are enforced inside them and require continued review.

- **Batch 004:** implement authenticated remote MCP using the shared rules; validate with a real coding agent; import remaining development tickets. Starting with Batch 005, manage development in ticketConfig.
- **Batches 005–006:** convert the prototype to React with visual regression, connect authentication and persistent workflows, and validate the complete user experience.
- **Batches 007–010:** GitHub App integration; Cloudflare AI assistant; onboarding, settings, Resend delivery and user guide; final security, accessibility, integration and deployment acceptance.

The [development register](../docs/development-register.md) contains ticket-level status. See the [Batch 001 audit](../docs/batch-001-audit.md), [Batch 002 report](../docs/batch-002.md) and [Batch 003 report](../docs/batch-003.md) for evidence and limitations. Never commit credentials or tokens.
