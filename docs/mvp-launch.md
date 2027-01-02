# MVP launch checklist

The React app uses Supabase authentication and persists workspace data through the backend Worker. GitHub sync is deployed. See [agent connections](mcp-connection.md) and [assistant checks](batch-008.md). Live production smoke testing with a real account still requires an authenticated Cloudflare Access session.

## First project walkthrough (draft for launch)

1. Open your profile and choose **Create account** or **Sign in**.
2. Choose **Connect GitHub**. Select the account that owns your repository. It can differ from your ticketConfig account. Grant access to the repository you want to use.
3. Open **Projects** and choose **Connect New Project**. Confirm the repository, branch and folder containing your ticket files. Open the project.
4. In **Backlog**, choose **New Batch** and give it a short name. Create a ticket with one clear acceptance criterion and assign it to the batch.
5. In **Tickets**, select your batch. Choose **Sync**, review changes across the whole project, then choose **Apply sync**. If the board is empty, clear search and check the selected batch, branch and folder before creating another ticket.
6. Optionally configure MCP in your coding agent using the connection guide. Verify the project and review the access requested before starting a task. You can manage tickets without an agent.

## Release checks

- [x] Replace simulated sign-in with Supabase sessions. Session handling keeps passwords out of workspace state and browser storage; sign-out, session expiry and two-user isolation are covered by browser and PGlite checks. Live production sign-in remains part of release validation.
- [x] Persist ticket edits, batch assignments and activity. Reloads, project switches and external/MCP writes preserve and refresh changes in the local checks.
- [ ] Verify GitHub installation, branch and folder selection, first sync and write-back against a test repository. Handle cancellation, missing permissions, conflicts and retries without duplicate tickets or lost edits.
- [ ] Add approved Codex and Claude Code logos beside provider names throughout setup and agent selection. Verify small sizes, contrast and accessible text labels.
- [ ] Give each provider a guided connection test. Show the active account and project, actionable errors, reconnect and disconnect. Verify a real task updates activity and survives refresh. Never report a running agent from demo data.
- [ ] Test the walkthrough with a first-time user. Support skipping optional steps, resuming setup and returning to the same ticket after authorization.
- [x] Move backlog, dialogs, onboarding and drag handling to React. Check creation, editing, moving and deletion with the browser suite.
- [ ] Test screen readers, touch targets and the full setup flow on physical mobile devices. Verify error recovery against live integrations.
