# Connect coding agents to ticketConfig

## Hosted connection

Choose your client in the [connection guide](https://ticket.sean-962.workers.dev/connection-guide). For Codex, run

```sh
codex mcp add ticketconfig-hosted --url https://ticket-mcp.sean-962.workers.dev/mcp
```

If the browser does not open, run `codex mcp login ticketconfig-hosted`. Sign in with your ticketConfig account email and password in the browser. Choose one project and review the permissions before approving. For a read-only connection, clear write and delete access.

Ask the agent to “List ticketConfig projects without making changes.” Check that only the selected project appears. If you also have the owner bridge, specify the hosted server by name. The two connections have independent permissions.

Revoke hosted access in Settings. Allow time for the change to propagate. Removing a server from a client only changes local configuration.

## Copilot in VS Code

Run `MCP: Add Server` from the Command Palette, choose HTTP, paste `https://ticket-mcp.sean-962.workers.dev/mcp` and name it `ticketconfig-hosted`. Start the server and authorize one project. Existing connections can keep their generated name. Find it with `MCP: List Servers`, restart if stopped and substitute the exact name in a new Agent chat.

> Use the ticketconfig-hosted MCP server to list my ticketConfig projects without making changes. If unavailable, stop and tell me. Do not use GitHub Issues or the terminal.

Check the returned project before requesting a write. A GitHub issue URL alone does not confirm ticket creation. Check the ticketConfig board for the new record.

## Local owner bridge

This setup is for the owner of this deployment. The agent starts a local Node process over stdio. The bridge sends authenticated requests to the existing Worker at https://ticket.sean-962.workers.dev/mcp. Cloudflare AI chat runs separately and cannot invoke these tools.

1. Use a trusted checkout with Node 22 or newer and run `npm ci`. Keep the Access service token in the private, Git-excluded docs/batch-004.md file as quoted CF-Access-Client-Id and CF-Access-Client-Secret assignments. Check the exclusion with `git check-ignore docs/batch-004.md` before storing credentials. The Access application needs a matching Service Auth policy.
2. Run `node scripts/sign-in-owner.mjs` interactively. It stores only a short-lived session in the ignored .dev.vars.ticketconfig-session file.
3. Run `node scripts/agent-setup.mjs` to print commands and JSON with absolute paths for this computer. Choose one setup below. The generator never installs anything or prints credentials.
4. Restart the client and ask it to list ticketConfig projects without making changes. Verify the project name before requesting its tickets. On expiry repeat sign-in and reconnect. The bridge reads credentials on each request.

| Client                                                                                            | Setup                                                                                                      |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Codex CLI                                                                                         | Use `node scripts/codex-ticketconfig.mjs` for one session or the generated user-wide registration command. |
| [Claude Code](https://code.claude.com/docs/en/mcp)                                                | Run the generated local registration from the target project. Check with `claude mcp list`.                |
| [Cursor](https://cursor.com/docs/context/mcp)                                                     | Merge the generated mcpServers entry into .cursor/mcp.json in a trusted project.                           |
| [GitHub Copilot in VS Code](https://code.visualstudio.com/docs/copilot/customization/mcp-servers) | Merge the servers entry into .vscode/mcp.json and start the server from MCP configuration.                 |
| [Gemini CLI](https://geminicli.com/docs/tools/mcp-server/)                                        | Merge the mcpServers entry into ~/.gemini/settings.json.                                                   |

The server exposes list_projects, list_records, get_ticket, create_project and run_command. Access covers the signed-in owner's projects, including edits and deletions. Use trusted clients and review tool approvals. A local process with filesystem access may read private files. Remove the entry from the client to disconnect, delete the saved session to stop future local requests and revoke compromised credentials.

Connect AI shows the latest authenticated handshake per client family, using client-reported names. The timestamp is historical and does not prove a process is still running. Choose Refresh after reconnecting. Run `node scripts/sign-out-agent.mjs` to clear the local bridge session. This does not revoke previously issued tokens. Copy a ticket prompt into an agent to begin work. MCP lets that agent read or update tickets. Starting a local process directly from the website would require a separate authorized runner.

For a single ticket, use `get_ticket` with the project and ticket UUIDs from Copy Prompt. This reads one ticket and up to ten recent activity records. Restart the client if its tool list predates this update.
