# Database

The Supabase CLI migrations live in `supabase/migrations/`. The initial migration creates owner-scoped projects, batches, tickets, assignments and activity records. Composite foreign keys prevent references across projects or owners. RLS uses the authenticated user ID and denies anonymous access. Activity records are append-only for authenticated clients, but are client-created and are not a tamper-proof audit trail.

Run `npm run check` for the local PostgreSQL-compatible isolation test. `npm run test:live-supabase` runs against a migrated test project with `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and two dedicated test accounts supplied through `TEST_USER_A_EMAIL`, `TEST_USER_A_PASSWORD`, `TEST_USER_B_EMAIL`, and `TEST_USER_B_PASSWORD`. It creates and removes a temporary project under user A; do not use production user accounts. If cleanup fails, inspect that test account. Do not commit credentials or log service-role keys.

Migration changes should be reviewed and tested before `supabase db push`. Batch 003 must implement atomic sequential numbering, batch locking, transitions and shared server operations. The current database permits authenticated owners to write their own rows directly and does not enforce those later workflow rules. Do not treat the prototype as a production application.
