# Batch 002 implementation and verification

## Scope and status

The migration was applied on 2026-12-31 to the owner-identified Supabase project `hgqvpmwlxkxveflavkyb`. Five owner-scoped tables have RLS enabled. Composite keys restrict related records to the same project and owner. Authenticated users may manage their own projects, batches, tickets and assignments; activity records are append-only to clients, not a trusted audit log. No service-role credential is shipped in the application.

Browser auth helpers use Supabase password sign-in/sign-up, persisted and refreshed sessions, state subscriptions and sign-out. Server helper verifies bearer tokens with Supabase Auth `getUser`. These helpers are not wired into the prototype or a deployed Worker: the prototype remains unchanged until its planned React conversion and backend work. Account creation confirmation and redirect behavior depend on Supabase Auth settings and have not been validated here.

## Validation

- `npm run check`: local PGlite PostgreSQL test creates two mock identities, exercises all tables, rejects forged ownership and cross-project links, and tests anonymous denial. This is a local database simulation, not a full Supabase stack.
- Supabase migration dry run listed only the initial migration; the migration was then applied successfully. A live metadata query confirmed RLS on all five tables.
- A live test created two disposable confirmed users through the Supabase admin API, signed in through Supabase Auth, refreshed a session, verified the user with Auth, created a project and related records, tested isolation, rejected unauthorized writes and anonymous reads, and deleted the test project and both users. No credentials were committed or printed. See `npm run test:live-supabase` for repeatable tests with dedicated accounts.
- Supabase security advisor initially flagged a pre-existing public `rls_auto_enable` event-trigger function. A second migration revoked API-role execution without removing the trigger; the security advisor then reported no issues at warning level.
- Live credential checks from Batch 001 verify endpoint access; they do not verify email delivery, confirmed account sign-up, or session behavior in the eventual UI.

## Revised acceptance and deferred application verification

Batch 002 is closed as the database and authentication foundation: migrations and ownership policies are applied, authentication/session helpers exist, and two-user live isolation and authentication tests passed.

During Batches 005–006, connect authentication and session state to the application and verify sign-up, sign-in, sign-out, refresh and authorized persistence through the UI. The current prototype is not authenticated and does not use this database. Batch 003 must enforce workflow rules server-side; direct owner writes currently do not enforce sequence or batch locking.
