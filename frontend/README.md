# React application

Run `npm ci` and `npm run dev` from the repository root. The root page uses React. The unmodified Stitch reference is at `/prototypes/v0.2.html` during development and stays outside the production bundle.

The app has one React root. The workspace hook restores the Supabase browser session, loads owner-scoped projects, batches, tickets and activity from the Worker (`GET /api/workspace`) and sends mutations through `POST /api/projects/:id/commands` or project metadata `PATCH` requests. Runtime Supabase configuration is loaded from `GET /api/config`; `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` can supply it at build time instead. The model holds UI state and selectors, while `mappers.ts` translates persisted records to the existing V0.2 shapes. No sample workspace data ships in production.

GitHub, coding-agent connections and the assistant still use simulated UI responses until Batches 007–009. Passwords are used only for Supabase form submission and are not stored in workspace state.

Logged-out and new-account sessions land on Projects with the six-step **Get started** guide in the bottom-right corner. The auth card can be closed to explore that page, and it supports email/password sign-in and sign-up, password reset, and Google OAuth (the Google provider must be enabled in Supabase).

## Verification

Run `npm run check` for lint, formatting, TypeScript, build and Node tests. Run `npm run check:ui` with Google Chrome installed for browser checks against a temporary local production preview.

The browser suite compares both versions in the same Chrome session at 320, 375, 414, 768, 1024 and 1440 pixels wide. Desktop comparisons also cover Backlog, Projects and ticket details. A pixel counts as different when any RGB channel differs by more than 10. A difference of 1% or more fails the check. Workflow checks use the deterministic fixture and mock Supabase/Worker contract under `tests/fixtures/` and `scripts/lib/` and cover authentication, reload persistence, batch locking, session expiry, MCP/backend refresh and console/overflow errors.

See the [Batch 006 notes](../docs/batch-006.md) and [launch checklist](../docs/mvp-launch.md) for implemented persistence and remaining live integration validation.
