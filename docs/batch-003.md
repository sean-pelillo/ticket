# Batch 003 — Core backend

## Implementation

The Cloudflare Worker provides authenticated project operations and owner-scoped lists under `/api/projects`. `POST /api/projects/:id/commands` invokes shared Supabase operations for batch create, edit, complete and delete; ticket create, edit, status, backlog movement and delete; and assignment create/delete. Browser and future MCP integrations can use the same `shared/core.ts` contract and database functions. Supabase verifies bearer identity and RLS controls reads. The Cloudflare Access policy remains in front of the Worker.

The database serializes commands on the owning project row. Counters start at 1, never reuse deleted identifiers, and tickets are numbered per project independently of batches. The UI is responsible for formatting batch numbers as three digits and tickets as five. Deleting an unfinished batch returns its tickets to the backlog. Completed batches are immutable. A batch can complete only when nonempty, every ticket is closed, and previous batches are complete. Later batches allow planning in `todo` but cannot advance while an earlier batch remains incomplete. Direct authenticated writes to batch, ticket and assignment tables and counter updates are revoked, so clients cannot bypass these checks. Project deletion is separately allowed to the owner.

Activity records are created for commands but are not a complete or tamper-proof audit log. The legacy prototype and frontend are not yet connected; Batch 006 will supply interface integration. The API returns generic validation and conflict errors, and its backend shared layer is not yet an MCP implementation.

## Validation and limits

- Local `npm run check` tests creation, sequencing, locks, completion, direct-write denial, owner isolation, batch deletion and backlog movement using PGlite.
- Supabase migrations `20261231230000` and `20261231231000` were applied. Live tests with two temporary users exercised auth, CRUD, isolation, locks, completion and twelve concurrent ticket creations; test data and users were removed. The batch-deletion path was verified via a local Wrangler Worker connected to the live database.
- Local Wrangler Worker integration verified a missing-token 401, project creation, foreign-user 404, ticket/batch commands, a conflict, batch deletion and project removal using temporary users. `wrangler deploy --dry-run` passed.
- The Worker was deployed to the existing hostname and the publishable Supabase key was stored as a Cloudflare runtime secret. Anonymous requests to both `/` and `/api/projects` redirect to Access. A subsequent authenticated production test passed through Cloudflare Access and Supabase Auth.
- The Supabase security advisor warns that authenticated users can execute the `SECURITY DEFINER` command functions. This exposure is intentional: the functions authenticate with `auth.uid()`, verify project ownership, use a fixed search path, and mediate writes. Anonymous execution and direct authenticated writes to protected tables are revoked. Continue reviewing these functions as the API evolves.
- The authenticated production API test passed project CRUD, two-user isolation, batch and ticket operations, assignments, locking, completion, backlog movement and 12 concurrent ticket creations. Two disposable users and the test project were removed. Batch 003 is closed; verify the product UI and its locking behavior in Batch 006.
- During the first production test attempt, a Cloudflare Access token was included in a diagnostic tool output. Revoke existing tokens for the ticket Access application and reauthenticate; this does not require removing its Access policy.
