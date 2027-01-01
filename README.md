# ticketConfig

ticketConfig is a ticket management platform for developers working with AI coding agents. It gives people and agents a shared view of what needs to happen, what’s in progress, and what must be finished before the next round of work begins.

**Status** — This repository contains the React preview of the [V0.2 prototype](./prototypes/v0.2.html). See the [launch checklist](./docs/mvp-launch.md). The workflow below describes the MVP goal. Live integrations are planned.

## How batches work

A ticket defines a task. A batch groups tickets that must be completed together. The board shows each ticket’s progress through development, while the batch sequence determines which work comes next.

1. **Define the work.** A developer and an AI agent turn a goal into tickets with clear completion criteria.
2. **Order the batches.** Group related tickets and put work that other tasks depend on first.
3. **Work through the active batch.** People and agents can create, edit, and upload tickets throughout development. Independent tickets in the same batch can move forward in parallel.
4. **Advance when every ticket is done.** If one ticket is blocked, the batch stays open. Once all tickets are complete, the next batch can begin.

For example, Batch 001 might cover a sign-in form, session handling, and authentication tests. Batch 002 might add a dashboard for signed-in users. The dashboard work waits until all three tickets in Batch 001 are complete.

Batches follow completion instead of a sprint calendar. A team can start its next iteration as soon as the current work is done.

## Planned integrations

The MVP will connect GitHub repositories with coding agents such as Codex and Claude Code so developers and agents can coordinate work through the same tickets.

The longer-term goal is to support work across the full software development lifecycle, including database changes in Supabase and deployments on Cloudflare. These integrations are outside the current prototype.

## Development

Install Node.js 22 or newer, then run `npm ci` and `npm run dev`. The current build uses sample data; it does not yet implement the planned integrations. Run `npm run check` for the local baseline. See the [Batch 001 audit](./docs/batch-001-audit.md) for deployment and credential checks, and the [development register](./docs/development-register.md) for the ten-batch execution plan and outstanding dependencies.
