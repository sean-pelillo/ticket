import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

test("mappers format persisted workspace records for the UI", async () => {
  const dir = await mkdtemp(join(tmpdir(), "ticket-mappers-"));
  const output = join(dir, "mappers.mjs");
  try {
    await build({
      entryPoints: ["frontend/src/mappers.ts"],
      outfile: output,
      bundle: true,
      format: "esm",
      platform: "node",
    });
    const { mapWorkspace, statusToDb, statusToUi } = await import(
      pathToFileURL(output).href
    );
    const projects = mapWorkspace({
      projects: [
        {
          id: "p",
          name: "ticket",
          repo: "owner/repo",
          branch: "develop",
          folder: "tickets/",
          last_synced: "2027-01-01T12:00:00.000Z",
          next_ticket_number: 8,
          next_batch_number: 3,
        },
      ],
      batches: [
        {
          id: "b",
          project_id: "p",
          number: 2,
          name: "Two",
          description: "Second",
          status: "completed",
        },
      ],
      tickets: [
        {
          id: "t",
          project_id: "p",
          batch_id: "b",
          number: 7,
          title: "Test",
          description: "Desc",
          acceptance_criteria: [{ text: "done", done: true }],
          status: "in_progress",
          type: "Bug",
          notes: "note",
          blocker: "waiting",
          priority: "High",
          execution: { state: "Running", agentId: "codex" },
          test_result: "2/2 passing",
          position: 4,
          created_at: "2027-01-01T10:00:00.000Z",
          updated_at: "2027-01-01T11:00:00.000Z",
        },
      ],
      activity_records: [
        {
          ticket_id: "t",
          action: "ticket.updated",
          text: "Edited ticket",
          created_at: "2027-01-01T11:00:00.000Z",
        },
      ],
    });
    assert.equal(projects.length, 1);
    assert.equal(projects[0].nextTicketNum, 8);
    assert.equal(projects[0].lastSynced, "2027-01-01 12:00");
    assert.equal(projects[0].batches[0].code, "002");
    assert.equal(projects[0].batches[0].status, "completed");
    const ticket = projects[0].tickets[0];
    assert.equal(ticket.id, "00007");
    assert.equal(ticket.status, "In Progress");
    assert.equal(ticket.order, 4);
    assert.deepEqual(ticket.activity, [
      { text: "Edited ticket", time: "2027-01-01 11:00" },
    ]);
    assert.equal(statusToDb["Done"], "done");
    assert.equal(statusToUi.closed, "Closed");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
