# ticketConfig

ticketConfig is a ticket management platform for developers working with AI coding agents. It gives people and agents a shared view of what needs to happen, what’s in progress, and what must be finished before the next round of work begins.

**Status** — This repository contains the React application converted from the [V0.2 prototype](./prototypes/v0.2.html). Authentication and workspace persistence connect to Supabase and the Cloudflare Worker. GitHub sync is deployed. See [Workers AI](docs/batch-008.md) and [coding agent setup](docs/mcp-connection.md). See the [project summary](./docs/project-summary.md) and [launch checklist](./docs/mvp-launch.md).

## How batches work

A ticket defines a task. A batch groups tickets that must be completed together. The board shows each ticket’s progress through development, while batch numbers suggest a working order.

1. **Define the work.** A developer and an AI agent turn a goal into tickets with clear completion criteria.
2. **Order the batches.** Group related tickets and put work that other tasks depend on first.
3. **Work through the active batch.** People and agents can create, edit, and upload tickets throughout development. Independent tickets in the same batch can move forward in parallel.
4. **Work in any batch.** Completed batches stay editable. Adding unfinished work or reopening a ticket reopens the batch. Deleting a batch keeps its tickets under Unbatched.

For example, Batch 001 might cover a sign-in form, session handling, and authentication tests. Batch 002 might add a dashboard for signed-in users. The dashboard work waits until all three tickets in Batch 001 are complete.

Batches follow completion instead of a sprint calendar. A team can start its next iteration as soon as the current work is done.

## Planned integrations

The MVP will connect GitHub repositories with coding agents such as Codex and Claude Code so developers and agents can coordinate work through the same tickets.

The longer-term goal is to support work across the full software development lifecycle, including database changes in Supabase and deployments on Cloudflare. These integrations are outside the current prototype.

## Development

Install Node.js 22 or newer, then run `npm ci` and `npm run dev`. The app loads Supabase runtime configuration from the Worker `/api/config` endpoint; use the deployed hostname or configure the Worker locally to sign in. Run `npm run check` for tests and `npm run check:ui` for Chrome parity/workflow checks. See the [Batch 001 audit](./docs/batch-001-audit.md) for deployment and credential checks, the [Batch 006 notes](./docs/batch-006.md) for persistence, and the [development register](./docs/development-register.md) for the ten-batch execution plan and outstanding dependencies.
