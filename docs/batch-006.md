# Batch 006 — Application persistence and authentication

## Scope

Batch 006 connects the React application to Supabase authentication and the existing Cloudflare Worker API. The application no longer ships sample projects or simulated sign-in state. GitHub authorization, coding-agent connections and the AI assistant remain simulated by design for Batches 007–009.

## Implementation

- `supabase/migrations/20270101000000_batch_006_persistence.sql` extends the owner-scoped schema with project `repo`, `branch`, `folder` and `last_synced`; ticket `type`, `notes`, `blocker`, `priority`, `execution`, `test_result`, `position` and `updated_at`; and human-readable `activity_records.text`. Project metadata writes are limited to the owner's metadata columns. Workflow tables remain writable only through the command functions and RLS remains enabled.
- `ticket_command` persists the richer ticket fields, ordering and activity text. Silent position updates reorder neighbouring tickets without changing `updated_at` or creating activity noise. Existing ticket positions are initialized from ticket numbers.
- The Worker serves public runtime configuration at `GET /api/config` and an authenticated owner-scoped workspace snapshot at `GET /api/workspace`. Project creation and `PATCH` validate and persist repository, branch, folder and last-synced metadata.
- `frontend/src/auth.ts` creates the Supabase browser client and exposes sign-in, sign-up, sign-out and auth-state subscription helpers. Passwords live only in form inputs during submission and are never placed in workspace state or persisted by the app.
- `frontend/src/api.ts`, `frontend/src/mappers.ts` and rewritten `frontend/src/useWorkspace.js` restore the Supabase session, load the workspace, map database records to the existing V0.2 model, and persist ticket, batch, assignment, project, settings-folder and sync changes. Stale in-flight loads are discarded when the signed-in user changes.
- The app gates logged-out, loading, backend-error and empty-project states. A `401` clears the local session and returns to sign-in with an expiry notice. New accounts with no projects land on Projects, and creating a project selects it.
- Ticket drag/drop updates status and failure/position mutation order; acceptance criteria toggles, notes, blockers, types, priorities, batch assignment and automatic batch completion persist. Search, batch filtering, lock messages, sync feedback and error toasts operate on backend-loaded data.
- Workspace refresh runs on focus/visibility and every 10 seconds, so writes made through MCP or another client appear in the UI. The browser suite also verifies a direct backend insert appears after Sync.
- The V0.2 pixel-parity and workflow suite now uses `tests/fixtures/v0.2-workspace.json` and `scripts/lib/mock-backend.mjs` to emulate the Supabase/Worker contract deterministically. Production uses real Supabase/Worker endpoints.

## Verification

- `npm run check` passes lint, formatting, TypeScript, build and 7 Node tests. Coverage includes the Batch 006 migration, command persistence fields/activity/position, two-user RLS isolation, Worker runtime config/auth requirements and database-to-UI mapping.
- `npm run check:ui` passes pixel comparison at 320, 375, 414, 768, 1024 and 1440 px and React workflows: ticket creation, drag/move, criteria, edits and activity across reload, delete, batch assignment across reload, project creation, folder settings across reload, project switching/back, simulated agent/settings flows, direct backend write visibility after Sync, sign-up confirmation/sign-in/sign-out, password non-storage and session expiry recovery.
- Migration `20270101000000_batch_006_persistence.sql` was applied to the linked Supabase project `hgqvpmwlxkxveflavkyb`; `supabase migration list` shows local and remote aligned.
- Supabase Auth URL configuration was corrected after a production sign-up email redirected to `http://localhost:3000`. The project Site URL is now `https://ticket.sean-962.workers.dev`; additional redirect URLs allow the production origin and path (`https://ticket.sean-962.workers.dev`, `https://ticket.sean-962.workers.dev/**`) and local Vite development (`http://localhost:5173`, `http://127.0.0.1:5173` with `/**`). `supabase config diff` reports no remaining differences. Email confirmation redirects should now return to the deployed application.
- `wrangler deploy --dry-run` succeeds. Deployment is performed by the existing Cloudflare Git integration after push.

## Remaining external validation

- Production sign-in and email delivery succeeded; re-test the confirmation link after the Site URL/redirect fix and smoke-test reload/project-switch persistence in production. This needs an interactive Cloudflare Access session and belongs to Batch 010 release validation.
- GitHub App authorization, real coding-agent dispatch, assistant backend and persistent agent/onboarding settings remain scheduled for Batches 007–009. The UI labels those connections as simulated where applicable.
