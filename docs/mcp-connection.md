# Connect Codex to ticketConfig

Run `node scripts/sign-in-owner.mjs` in a terminal to sign in as the ticketConfig owner. The password is not stored. This writes a short-lived Supabase access token to `.dev.vars.ticketconfig-session`, an ignored file with restricted permissions. The sign-in helper requires the Supabase CLI to be authenticated to the linked project.

Keep the Cloudflare Access Client ID and Client Secret in the locally excluded, private `docs/batch-004.md` file as `CF-Access-Client-Id` and `CF-Access-Client-Secret` assignments. Never commit or publish this file. Cloudflare Access must have an enabled service token and an application Service Auth policy matching it.

From the project directory, launch `node scripts/codex-ticketconfig.mjs` to open the Codex CLI with the remote MCP connection. Arguments after the script are passed through to Codex, for example `node scripts/codex-ticketconfig.mjs exec 'List my ticketConfig projects'`. The launcher supplies credentials through the child process environment; software running in that environment may be able to read them. Use only trusted tools and processes. Codex may ask for approval before running MCP tools.

The token is not automatically refreshed. When the launcher reports an expired session, sign in again. This configures the launched CLI process, not the Codex desktop app or other terminals. The MCP endpoint uses both Cloudflare Access and the Supabase user session, and its operations share the API's owner checks and database rules.
