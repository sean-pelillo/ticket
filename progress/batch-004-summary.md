# Batch 004 session handoff

Batch 004 is complete. The deployed Cloudflare Worker exposes a stateless, authenticated MCP endpoint that uses the existing owner-scoped API and database command rules. Cloudflare Access remains enabled, with a Service Auth policy for the coding-agent token and the existing account-members policy retained.

A real Codex CLI session connected to the production MCP endpoint and read the ticketConfig project and its ten batches. Live checks covered missing-token denial, project and ticket reads, creating and completing work, batch locking, and isolation from a second authenticated user. The temporary test project and user were deleted. Local `npm run check` passed.

The remaining development work was imported into the owner’s ticketConfig project. Application batches 001–010 match the planning numbers. Batches 001–003 each contain a clearly labeled historical completion summary; Batch 004’s three tickets are closed and the batch is complete. Batches 005–010 contain 13 remaining tickets. Starting with Batch 005, manage development in ticketConfig.

Run `node scripts/codex-ticketconfig.mjs` from the project directory to connect the Codex CLI. The [connection guide](../docs/mcp-connection.md) explains setup and renewal. Supabase sessions expire and are not automatically refreshed; rerun `node scripts/sign-in-owner.mjs` when needed. The launcher configures the CLI process, not the desktop app.

The deployed interface is still the simulated prototype. Batch 005 converts it to React; Batch 006 connects authentication and persistent workflows. The local `docs/batch-004.md` contains private credentials and must not be committed or pushed. The local session file is also private and ignored. A previously exposed Cloudflare service secret was rotated and replaced.
