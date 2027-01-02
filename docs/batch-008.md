# Batch 008 — Cloudflare AI assistant

The Worker uses [Llama 3.3 70B Instruct](https://developers.cloudflare.com/workers-ai/models/llama-3.3-70b-instruct-fp8-fast/) via the AI binding. Product instructions and fresh context guide each answer. No model training or separate browser AI key is required. Local Wrangler development uses remote inference and may incur usage.

POST /api/projects/{projectId}/assistant accepts a question and an optional ticketId (database UUID). The Worker verifies the Supabase bearer token and project owner, then queries through row-level security. The board sends up to 40 recent ticket summaries and 20 batch summaries. Ticket chat sends only that ticket, its batch when available, a description excerpt and up to 20 acceptance criteria. Both include project name. Avoid secrets in questions, titles, blockers, descriptions and criteria. The app does not persist transcripts or send previous messages.

The model has no commands or tools. Topic restrictions are instructions and can fail. Review answers before acting. The Worker caps questions at 1,200 characters, output at 480 tokens and requests at six per minute per user using the [Cloudflare rate limiter](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/). Limits are approximate per Cloudflare location. They do not guarantee a global spending cap. Missing bindings disable inference.

## Verification

A local Worker with remote inference identified a synthetic blocker and refused an unrelated recipe. Automated checks exercise authorization, field selection, errors, throttling, both chat panels and the [coding agent bridge](mcp-connection.md).

After deployment, sign in through Access and Supabase. Compare a project summary and a single-ticket answer with saved records. Switch projects and check that chats stay separate. Check unrelated questions, text embedded in tickets asking the assistant to change status, and retry after the rate limit. Verify no ticket changes occur.
