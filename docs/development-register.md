# MVP development register

This repository register is the planning source until Batch 004 imports the remaining work into ticketConfig. Status means implemented and verified only where explicitly stated; prototype screens are simulated. Execute batches sequentially. IDs below are planning identifiers, not application-generated ticket numbers.

## Batch 001 — Development environment

- B001-01 **Done:** audit checkout, prototype and Wrangler configuration; preserve root prototype.
- B001-02 **Done:** establish directories, dependency lockfile, Node/TypeScript, lint, formatting, tests and CI.
- B001-03 **Done:** create read-only credential and Access checks; run available local checks.
- B001-04 **Done:** read-only Supabase and Resend checks passed; Access policy, disabled previews, anonymous redirect, owner-confirmed sign-in and successful one-asset Cloudflare deployment were verified. Runtime bindings for later backend integrations remain future work.
- B001-05 **Done:** publish the baseline using the authenticated `sean-pelillo` account; GitHub CI passed.

## Batch 002 — Database and authentication

- B002-01 **Done:** initial migration applied to the identified Supabase project; five owner-scoped tables created.
- B002-02 **Partially implemented:** RLS, ownership and authentication/session helpers exist; the prototype and deployed Worker do not use them yet.
- B002-03 **Partially verified:** local and live two-user isolation tests passed; application-level sign-up and session flows remain unverified.
- **Remaining:** connect authentication and persistence to the application, then validate account and session flows. Prototype conversion is planned for Batch 005.

## Batch 003 — Backend and rules

- B003-01 **Remaining:** Worker endpoints, validation, authorization and shared business logic.
- B003-02 **Remaining:** atomic project-scoped sequential batch and ticket numbering, backlog, statuses and acceptance criteria.
- B003-03 **Remaining:** batch locking/completion and concurrency tests.
- **Dependency:** Batch 002 database and runtime bindings.

## Batch 004 — MCP

- B004-01 **Remaining:** authenticated remote MCP operations sharing backend permissions and rules.
- B004-02 **Remaining:** connection documentation and real Codex or Claude Code validation.
- B004-03 **Remaining:** import outstanding development tickets; manage subsequent batches in ticketConfig.
- **Dependency:** accessible authenticated deployment and a real agent connection.

## Batch 005 — Prototype conversion

- B005-01 **Done:** V0.1 prototype exists as `index.html`.
- B005-02 **Remaining:** React/TypeScript/Vite conversion preserving design, interactions, accessibility and responsive behavior.
- B005-03 **Remaining:** production build and visual regression against original.

## Batch 006 — Application functionality

- B006-01 **Remaining:** connect project, batch, ticket, backlog and history workflows to persistent backend.
- B006-02 **Remaining:** drag/drop, search, filters, criteria and feedback states; verify MCP changes appear in UI.
- **Dependency:** Batches 003–005.

## Batch 007 — GitHub integration

- B007-01 **Remaining:** configure GitHub App with minimum permissions and secure installation flow.
- B007-02 **Remaining:** repository connection, selection, disconnection and supported activity associations; test revocation.
- **Dependency:** owner-controlled GitHub App configuration and credentials.

## Batch 008 — Cloudflare AI assistant

- B008-01 **Done:** simulated assistant interface exists in prototype.
- B008-02 **Remaining:** server-side Cloudflare AI integration with authorized context, usage safeguards, errors and graceful unavailability.
- **Dependency:** Cloudflare AI account ID and API token are configured as GitHub secrets; runtime binding and live validation remain outstanding.

## Batch 009 — Onboarding, settings, email and guide

- B009-01 **Remaining:** connect onboarding, settings, agent configuration and Copy Prompt; evaluate supported dispatch without simulated success.
- B009-02 **Remaining:** validate Resend credentials and delivery; document sending-domain requirements.
- B009-03 **Remaining:** create Docs/User Guide matching prototype and covering real workflows.
- **Dependency:** real integration configuration and verified sending identity for delivery.

## Batch 010 — Release validation

- B010-01 **Remaining:** unit, integration, end-to-end, isolation, concurrency, accessibility, responsive and browser tests.
- B010-02 **Remaining:** validate integrations, credentials, public assets, deployment and rollback; remove mock production behavior.
- B010-03 **Remaining:** final acceptance report and unresolved-risk review; keep Access enabled.
- **Dependency:** completed preceding batches, configured integrations and owner access for deployment verification.
