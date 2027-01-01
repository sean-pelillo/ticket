# Backend

Cloudflare Worker implementation begins in Batch 003. Do not expose server credentials to static assets.

`auth.ts` provides bearer-token verification against Supabase Auth; it is not yet deployed or connected to endpoints.

`worker.ts` exposes the authenticated project API; `../shared/core.ts` routes commands through owner-checked database functions. See `../docs/batch-003.md`.

The stateless MCP endpoint and Codex connection are documented in the [MCP connection guide](../docs/mcp-connection.md).
