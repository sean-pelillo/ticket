# MVP development register

Outstanding work has been imported into the owner’s ticketConfig project. Starting with Batch 005, manage development in ticketConfig; this register is a reference. Status means implemented and verified only where explicitly stated; prototype screens are simulated. Execute batches sequentially. IDs below are planning identifiers, not application-generated ticket numbers.

## Batch 001 — Development environment

- B001-01 **Done:** audit checkout, prototype and Wrangler configuration; preserve root prototype.
- B001-02 **Done:** establish directories, dependency lockfile, Node/TypeScript, lint, formatting, tests and CI.
- B001-03 **Done:** create read-only credential and Access checks; run available local checks.
- B001-04 **Done:** read-only Supabase and Resend checks passed; Access policy, disabled previews, anonymous redirect, owner-confirmed sign-in and successful one-asset Cloudflare deployment were verified. Runtime bindings for later backend integrations remain future work.
- B001-05 **Done:** publish the baseline using the authenticated `sean-pelillo` account; GitHub CI passed.

## Batch 002 — Database and authentication

- B002-01 **Done:** initial migration applied to the identified Supabase project; five owner-scoped tables created.
- B002-02 **Done (foundation):** RLS, ownership and authentication/session helpers exist; prototype integration is deferred to Batches 005–006.
- B002-03 **Done (foundation):** local and live two-user isolation, sign-in and session refresh tests passed; application-level flows are deferred to Batches 005–006.
- **Closed:** foundation acceptance met. Connect authentication and persistence and validate account and session flows in Batches 005–006.

## Batch 003 — Backend and rules

- B003-01 **Done:** Worker endpoints, validation, authorization and shared business logic; authenticated production API checks passed.
- B003-02 **Implemented and tested:** atomic project-scoped numbering, backlog, statuses and acceptance criteria.
- B003-03 **Implemented and tested:** batch completion and concurrency. The editable batches migration supersedes the original ordering and read-only rules.
- **Closed:** authenticated API verification passed through Cloudflare Access. The owner confirmed Access application tokens were revoked following a diagnostic token exposure.

## Batch 004 — MCP

- B004-01 **Done:** authenticated remote MCP operations share backend permissions and rules; live production commands and two-user isolation passed.
- B004-02 **Done:** connection documented and a real Codex CLI session read the project and batches through the authenticated production endpoint.
- B004-03 **Done:** imported and verified 16 outstanding planning tickets in matching batches 004–010; the Batch 004 tickets and batch were closed through MCP.
- **Closed:** production MCP and real Codex connectivity passed; begin Batch 005 in ticketConfig.

## Batch 005 — Prototype conversion

- B005-01 **Done:** V0.1 prototype is archived at commit 4de46a6 in `index.html`.
- B005-02 **Done:** React now handles the V0.2 prototype interactions, including dialogs, board moves, onboarding, and simulated connections. See [frontend notes](../frontend/README.md).
- B005-03 **Done:** Production build and `npm run check:ui` pass. Chrome comparison against Stitch V0.2 covered the board at 320, 375, 414, 768, 1024 and 1440 px and desktop backlog, projects and ticket detail. Small pixel differences remain. See [launch checks](mvp-launch.md).

## Batch 006 — Application functionality

- B006-01 **Done:** React authentication uses Supabase sessions; projects, batches, tickets, ordering, metadata and activity persist through authenticated Worker commands. The migration was applied to the linked Supabase project; see [Batch 006 notes](batch-006.md).
- B006-02 **Done (local verification):** board moves, search and batch filters, acceptance criteria, loading/error/session-expiry feedback and MCP refresh all use persisted workspace data. Browser and PGlite checks pass; live production browser verification after deployment remains part of Batch 010.
- **Dependency:** Batches 003–005.

## Batch 007 — GitHub integration

- B007-01 **Done** — [GitHub App setup](batch-007.md), OAuth and selected repository installation verified in production.
- B007-02 **In progress** — deployed the picker, preview, imports and write-back. Verified a no-change sync live. Live file round-trip, revocation and activity associations remain.

## Batch 007a — Desktop design system

- Desktop workspace, forms, dialogs and utility panels follow [DESIGN.md](../DESIGN.md). The desktop suite checks typography, overflow, the four-column board and assistant placement at five widths. Narrow boards retain the prototype comparison.

## Batch 008 — Cloudflare AI assistant

- B008-01 **Done:** simulated assistant interface exists in prototype.
- B008-02 **Done:** [read-only streaming assistant](batch-008.md) with owner-scoped context, usage limits and failure handling.
- **Verified:** Deployed to Cloudflare. Both assistant scopes and MCP passed with an isolated production test account. See [verification notes](batch-008.md).

## Batch 009 — Onboarding, settings, email and guide

- B009-01 **Done:** resumable onboarding, per-project settings, MCP handshake history and verified clipboard handoff. Codex and Claude Code connected to production with an isolated account. See [verification and dispatch boundaries](batch-009.md).
- B009-02 **Blocked on sender verification:** Resend API access passed. No verified sending domain was found. [DNS and delivery checks](batch-009.md#remaining-email-dependency) are documented.
- B009-03 **Done:** published the [user guide](https://ticket.sean-962.workers.dev/user-guide) with links from Settings and the agent connection guide.

## Batch 009a — Hosted MCP and OAuth

[Deployment and verification notes](batch-009a.md) cover browser authorization, project permissions, client compatibility and revocation.

## Batch 010 — Release validation

- B010-01 **Remaining:** unit, integration, end-to-end, isolation, concurrency, accessibility, responsive and browser tests.
- B010-02 **Remaining:** validate integrations, credentials, public assets, deployment and rollback; remove mock production behavior.
- B010-03 **Remaining:** final acceptance report and unresolved-risk review; keep Access enabled.
- **Dependency:** completed preceding batches, configured integrations and owner access for deployment verification.
