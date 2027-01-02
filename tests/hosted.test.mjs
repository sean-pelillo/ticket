import { test } from "node:test";
import assert from "node:assert/strict";
import { allowed } from "../hosted/policy.mjs";
test("hosted agent grants restrict projects and destructive commands", () => {
  const g = { project: "mine", write: false, remove: false };
  const command = (action) =>
    allowed(g, "/api/projects/mine/commands", "POST", { action });
  assert(allowed(g, "/api/projects/mine/tickets/t", "GET"));
  assert(!allowed(g, "/api/projects/other/tickets", "GET"));
  assert(!allowed(g, "/api/projects", "POST"));
  assert(!command("ticket.update"));
  g.write = true;
  assert(command("ticket.update"));
  assert(!command("batch.delete"));
  g.remove = true;
  assert(command("ticket.delete"));
  assert(!command("unknown"));
  assert(
    !allowed(g, "/api/projects/other/commands", "POST", {
      action: "ticket.delete",
    }),
  );
});
