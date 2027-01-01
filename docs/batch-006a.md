# ticketConfig project summary

_Last updated: January 1, 2027_

ticketConfig is a ticket management platform for developers working with AI coding agents. The React application now uses real Supabase authentication and persists workspace data through the Cloudflare Worker. Real GitHub and AI integrations remain scheduled for later batches.

## Accomplished

- **Batch 001 — Development environment:** Node/TypeScript setup, linting, formatting, tests, CI, read-only credential checks, and the baseline Cloudflare Worker deployment with Access protection.
- **Batch 002 — Database and authentication:** Owner-scoped Supabase schema with RLS, auth helpers, and local/live isolation checks.
- **Batch 003 — Backend and rules:** Authenticated Worker project API with atomic numbering, batch locking/completion, ticket/backlog commands, deletion rules, and concurrency checks.
- **Batch 004 — MCP:** Authenticated remote MCP server at `/mcp`, shared backend permissions, documented Codex connectivity, and live production validation.
- **Batch 005 — Prototype conversion:** The V0.2 Stitch prototype was converted to React/Vite while preserving visual parity and dialogs, board moves, onboarding, and responsive layouts.
- **Batch 006 — Application functionality:**
  - Replaced simulated sign-in with Supabase sessions: sign-up, email confirmation state, sign-in, session restore, sign-out, expiry handling, and per-user isolation. Passwords are never stored in workspace state or browser storage.
  - Connected the React UI to persistent projects, batches, tickets, acceptance criteria, notes, blockers, priorities, execution fields, ordering, project metadata, settings folder, last-synced time, and activity.
  - Added workspace loading/error/empty states, 10-second/focus/visibility refresh, and MCP/backend write visibility in the UI.
  - Applied migration `20270101000000_batch_006_persistence.sql` to the linked Supabase project `hgqvpmwlxkxveflavkyb`.
  - Fixed Supabase Auth URL configuration after production sign-up: Site URL is `https://ticket.sean-962.workers.dev`, with production and local Vite redirect allowlists.
  - Added deterministic browser mocks, fixtures, mapper tests, and Worker tests. `npm run check` (7 tests) and `npm run check:ui` pass; `wrangler deploy --dry-run` succeeds.
- **Batch 006a — Lazy onboarding and auth refresh:**
  - Logged-out and new-account sessions now land on **Projects** instead of Tickets, with the six-step **Get started** guide in the bottom-right. Onboarding state persists per user in `localStorage` under `ticketconfig:onboarding:<userId>`.
  - Rebuilt the auth experience as a single rounded card matching the reference screens: close X, eyebrow/title, Sign in/Create account tabs, labeled fields, password visibility toggles, blue primary action, Google button and footer switch link.
  - Added functional Supabase password reset, password-recovery update screen, and Google OAuth helpers/buttons. Passwords are still never stored in browser storage.
  - Preserved account confirmation, session expiry, sign-out and existing auth selectors. Added browser coverage for auth structure, password toggles, reset flow, dismissible sign-in gate, new-user Projects landing and six-step onboarding.

## Working now in production

- Supabase sign-up/sign-in, email confirmation, password reset/recovery, session persistence and expiry handling.
- Lazy Projects-first onboarding with a dismissible auth card and persisted six-step guide progress. Forgot password works with the configured redirect allowlist.
- Google OAuth is wired to Supabase (`signInWithOAuth`) but requires the Google provider to be enabled/configured in Supabase Auth before live use.
- Persisted project, batch, ticket, assignment, activity, and project metadata changes across reloads and project switches.
- Workspace refresh from backend/MCP writes.

## Still simulated or planned

- **Batch 007 — GitHub integration:** Real GitHub App authorization, repository/branch selection, disconnection, and sync/write-back. The onboarding `github`, `repo` and `folder` steps still call simulated completion/UI paths and should be wired to the real GitHub App flow while preserving the existing `ONBOARDING_STEPS` IDs, labels and completion hooks. Current GitHub UI remains simulated; only project metadata persistence is real.
- **Batch 008 — Cloudflare AI assistant:** Real server-side AI with authorized project context and usage safeguards. The current assistant returns canned local responses and is labeled as simulated.
- **Batch 009 — Onboarding, settings, email, guide:** Real agent dispatch, provider connection tests, Resend delivery validation, and user documentation.
- **Batch 010 — Release validation:** Production browser walkthrough, accessibility/mobile testing, integration validation, removal of mock production behavior, and final acceptance review.

## Key docs

- [Development register](development-register.md)
- [MVP launch checklist](mvp-launch.md)
- [Batch 006 notes](batch-006.md)
- [MCP connection](mcp-connection.md)
- [Frontend notes](../frontend/README.md)
