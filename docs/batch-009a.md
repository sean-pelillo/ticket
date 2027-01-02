# Batch 009a — Hosted MCP and OAuth

The [connection guide](https://ticket.sean-962.workers.dev/connection-guide) and Connect AI dialog include copyable commands. Hosted access uses the separate ticket-mcp Worker on workers.dev. The owner bridge remains available independently. See [setup](mcp-connection.md).

## Production verification

- A disposable account authorized a single project. The MCP client saw only that project, received an error for the other project, created a ticket in the approved project and renewed its session.
- The account revoked the grant in Settings. The old access token returned HTTP 401. A new grant can take time to appear in Settings.
- Codex completed browser authorization with read-only access. Claude Code and Gemini CLI both reported Connected using a temporary read-only token issued through browser consent. Their own interactive OAuth flows still need testing.
- Copilot CLI accepted the HTTP server configuration. The published Cursor and VS Code snippets parsed successfully and both URLs returned the expected OAuth challenge on unauthenticated initialization. In VS Code the user confirmed Copilot authorization, discovery of all four tools, project listing and ticket creation on the live board after specifying the generated server name. The first attempt created a separate GitHub issue. Cursor sign-in remains unverified.
- Both temporary client test grants were revoked and both user IDs were confirmed absent after cleanup. The earlier timed-out run also logged successful account deletion.
- One write test timed out. A separate run succeeded. Check the project for an existing ticket before retrying a timed-out write.

## Follow-up

Hosted sign-in requires a ticketConfig email and password. Federated sign-in and a custom hostname remain future work. Keep the private app behind Access. When moving the MCP endpoint, update issuer and resource URLs, service routing, guide examples and client configurations together. Test fresh authorization and revocation before retiring the old host.
