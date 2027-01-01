# Batch 007 — GitHub App setup

Register a GitHub App with repository Contents read and write and the required Metadata read permission. Leave webhooks and automatic authorization during installation off. Use the following OAuth callback URL for production.

    https://ticket.sean-962.workers.dev/api/github/callback

Configure GITHUB_APP_SLUG, GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET with Wrangler secret put for the ticket Worker. Use the App client ID, distinct from the numeric App ID. Keep the client secret out of Vite. For local testing use Wrangler with a separate app and a registered HTTPS callback on the same origin as the UI.

From Projects, connect GitHub and authorize the app. Install it on selected repositories in the new tab, then return and refresh. Pick a repository and branch, save and reload. Verify a branch with a slash, cancellation, an empty installation, removal of access and a second ticketConfig account. The Worker uses a GitHub App user token encrypted in an HttpOnly cookie bound to the Supabase user for up to eight hours. Reauthorize after expiry.

Selection saves project metadata. Selecting an existing repository updates that project. Disconnect clears the project repository field only. Installation removal is managed on GitHub. The production installation is limited to sean-pelillo/ticket. The migration 20270101010000_github_sync.sql is applied. OAuth, repository and branch discovery, and a no-change sync were verified in production.

## Review and apply

Choose Sync on the Tickets board. The preview covers the whole project, including backlog and other batches. Review the destination, incoming files and outgoing files before choosing Apply sync. Each push creates one commit on the selected branch. Notes, blockers and acceptance criteria are visible to repository readers. A changed branch head or project invalidates the preview.

Files use the five-digit ticket number, for example tickets/00001.md. The first line is the title. Keep the fenced metadata block and blank lines intact. Edit the description below the block. A minimal example follows.

````markdown
# Add a keyboard shortcut

```json ticketConfig-v1
{
  "status": "todo",
  "type": "Feature",
  "priority": "Medium",
  "blocker": null,
  "notes": "",
  "test_result": "Not run",
  "acceptance_criteria": []
}
```

Open search with the keyboard.
````

Use todo, in_progress, done or closed for status. Each acceptance criterion has a text string and a done boolean. Batch membership, ordering, execution data and assignments stay in ticketConfig. New files must start at the project's next available number and be sequential. Imports create backlog tickets. Files with other names are ignored.

The Worker compares normalized file contents with the last successful sync. Divergent edits, an unmatched deletion or an invalid numbered file block the operation. Restore missing files or reconcile the two copies and preview again. Changing the destination clears the baseline. The first comparison requires existing pairs to match.

GitHub and Supabase commit separately. If the commit succeeds and local changes fail, refresh and retry. Matching files are skipped. Imports run together with the same permissions as manual edits. Limits are 40 tickets per project, 100 KB per file and 2 MB per commit. Protected branches may reject direct commits.

## Remaining live check

On an isolated branch, export a test ticket, edit its description in GitHub, import it, and verify a second preview shows no changes. Verify simultaneous edits and permission removal. Automated tests use a simulated GitHub API and PGlite.
