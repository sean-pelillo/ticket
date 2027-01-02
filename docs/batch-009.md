# Batch 009 — Setup, preferences and coding agents

## Shipped

- The setup checklist remembers its open step and active project per signed-in account on this browser. Dismiss it and choose **Settings → Reopen setup** to return. A skipped agent stays optional. GitHub imports open the sync preview.
- Settings saves the folder and default coding agent on the project in Supabase. The same folder validator runs before GitHub sync. The default selects a handoff destination. It grants no access.
- **Connect AI** shows the signed-in account, project, setup steps and most recent authenticated MCP initialization for each supported client family. The client reports its name. This history does not establish identity, continued access or task execution. Older bridges and unfamiliar names may appear under Other MCP client.
- **Copy Prompt** includes project and ticket identifiers, branch, notes, blocker and criteria. Continue Task adds recent activity. The editable drafts are separate while the ticket stays open. Review the contents before sharing.
- The [user guide](https://ticket.sean-962.workers.dev/user-guide) is linked from Settings. The [agent guide](https://ticket.sean-962.workers.dev/connection-guide) covers client registration. See [operator notes](mcp-connection.md).

## Connection and dispatch boundaries

The browser cannot launch a local CLI through the existing MCP transport. Agents initiate the connection and can read and update owned tickets through the Worker. To start work, copy the prompt into a trusted agent and review tool approvals. The app does not mark work as running on copy. No remote shell, arbitrary command field or automatic execution was added.

After a session expires, run `node scripts/sign-in-owner.mjs` from a trusted checkout, restart the client and refresh Connect AI. The script loads the publishable key through Cloudflare Access. It no longer requires an authenticated Supabase management CLI. Run `node scripts/sign-out-agent.mjs` to clear the saved bridge session on disk. Existing bearer tokens remain valid until expiry.

## Verification

On January 2, 2027, the linked database received the project preference and agent history migrations. An isolated account saved settings through the production API. A real stdio MCP client created a synthetic ticket, and the refreshed workspace contained the ticket and activity. Codex CLI discovered four tools through its app server. Claude Code passed its MCP health check. Browser sign-in showed the ticket, both native client timestamps and the saved default. A changed folder survived reload. The Settings link opened the deployed user guide. Temporary users and test client configurations were removed.

The Chrome suite covers interrupted setup, dismissal, reopening, skipping, invalid folders, refresh, settings, handoff drafts and clipboard output. Local database tests check account isolation. Cursor, Gemini CLI and Copilot configuration instructions are available, but their native clients were not tested. Real owner authorization and individual task execution are separate from the temporary-account checks.

## Remaining email dependency

The [read-only GitHub Actions run](https://github.com/sean-pelillo/ticket/actions/runs/53249294053) confirmed Resend API access and found no verified sending domain. No email was sent. This does not test Supabase Auth email delivery.

1. Choose a domain or subdomain the organization owns and add it to Resend. Follow [Resend domain verification](https://resend.com/docs/add-a-domain).
2. Publish the exact DKIM and SPF records generated for that domain. Use DNS-only mode for verification CNAMEs. Confirm verification and sending capability in the dashboard.
3. Select a From address on the verified domain. Keep the API key server-side. Rerun the read-only integration workflow.
4. With an approved test recipient, send a test through the intended production mail path and check delivery events and inbox receipt. Record the result without credentials or recipient data. API acceptance alone does not demonstrate delivery.
