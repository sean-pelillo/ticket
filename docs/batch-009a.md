# Batch 009a — Hosted MCP and OAuth

The [connection guide](https://ticket.sean-962.workers.dev/connection-guide) and Connect AI dialog include copyable commands. Hosted access uses the separate ticket-mcp Worker on workers.dev. The owner bridge remains available independently. See [setup](mcp-connection.md).

## Production verification

- A disposable account authorized a single project. The MCP client saw only that project, received an error for the other project, created a ticket in the approved project and renewed its session.
- The account revoked the grant in Settings. The old access token returned HTTP 401. A new grant can take time to appear in Settings.
- Codex completed browser authorization with read-only access. Claude Code registered the server and requested authentication. Full Claude Code, Cursor, VS Code and Gemini CLI flows still need verification.
- One write test timed out. A separate run succeeded. Check the project for an existing ticket before retrying a timed-out write.

## Follow-up

Hosted sign-in requires a ticketConfig email and password. Federated sign-in and a custom hostname remain future work. Keep the private app behind Access. When moving the MCP endpoint, update issuer and resource URLs, service routing, guide examples and client configurations together. Test fresh authorization and revocation before retiring the old host.
