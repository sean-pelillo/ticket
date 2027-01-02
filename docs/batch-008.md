# Batch 008 — Cloudflare AI assistant

The Worker uses [Llama 3.3 70B Instruct](https://developers.cloudflare.com/workers-ai/models/llama-3.3-70b-instruct-fp8-fast/) via the AI binding. Product instructions and fresh context guide each answer. No model training or separate browser AI key is required. Local Wrangler development uses remote inference and may incur usage.

POST /api/projects/{projectId}/assistant accepts a question and an optional ticketId (database UUID). The Worker verifies the Supabase bearer token and project owner, then queries through row-level security. The board sends up to 40 recent ticket summaries and 20 batch summaries. Ticket chat sends only that ticket, its batch when available, a description excerpt and up to 20 acceptance criteria. Both include project name. Avoid secrets in questions, titles, blockers, descriptions and criteria. The app does not persist transcripts or send previous messages.

The model has no commands or tools. Topic restrictions are instructions and can fail. Review answers before acting. The Worker caps questions at 1,200 characters, output at 480 tokens and requests at six per minute per user using the [Cloudflare rate limiter](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/). Limits are approximate per Cloudflare location. They do not guarantee a global spending cap. Missing bindings disable inference.

## Verification

A local Worker with remote inference identified a synthetic blocker and refused an unrelated recipe. Automated checks exercise authorization, field selection, errors, throttling, both chat panels and the [coding agent bridge](mcp-connection.md).

For future releases, sign in through Access and Supabase. Compare a project summary and a single-ticket answer with saved records. Switch projects and check that chats stay separate. Check unrelated questions, text embedded in tickets asking the assistant to change status, and retry after the rate limit. Verify no ticket changes occur.

## Production checks and security review — January 2, 2027

Cloudflare Worker version `a381022d-60b9-4b09-9b10-b67173933e07` served the [connection guide](https://ticket.sean-962.workers.dev/connection-guide) from both the header and Connect AI dialog. The deployed browser check followed both links through Cloudflare Access. Local browser checks used mock streaming responses.

- Two temporary Supabase accounts passed the existing live suite for session refresh, persistence, project isolation and anonymous denial. The public site redirected unauthenticated requests to Cloudflare Access.
- The live Worker returned the correct synthetic blocker in project and ticket streams and declined an unrelated question. An MCP SDK client launched the stdio bridge and listed the temporary project over the deployed endpoint. Temporary projects and accounts were removed.
- Both full and production-only npm audits reported zero known vulnerabilities at review time. Local tests covered missing bindings, throttling, authorization and provider failure.
- **Fixed credential handling gap.** The private Access file was excluded only in this checkout. Added a repository-wide ignore rule for docs/batch-004.md in commit 5819376. Verified the rule, local file permissions (0600) and absence of this path in available Git history.
- **Limits.** This was a defensive review. No offensive testing was performed. Prompt restrictions can fail, and the bridge has owner-level ticket permissions. Provider-specific client setup still needs verification in each user's environment. Browser-initiated dispatch remains outside this release.
