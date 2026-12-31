import { createClient } from "@supabase/supabase-js";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const names = [
  "SUPABASE_URL",
  "SUPABASE_PUBLISHABLE_KEY",
  "TEST_USER_A_EMAIL",
  "TEST_USER_A_PASSWORD",
  "TEST_USER_B_EMAIL",
  "TEST_USER_B_PASSWORD",
];
if (names.some((name) => !process.env[name])) {
  console.error(
    "Live test requires Supabase URL/key and two dedicated test-user email/password pairs.",
  );
  process.exit(1);
}
const opts = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
};
const makeClient = () =>
  createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_PUBLISHABLE_KEY,
    opts,
  );
const a = makeClient();
const b = makeClient();
const anon = makeClient();
let projectId;
try {
  const loginA = await a.auth.signInWithPassword({
    email: process.env.TEST_USER_A_EMAIL,
    password: process.env.TEST_USER_A_PASSWORD,
  });
  const loginB = await b.auth.signInWithPassword({
    email: process.env.TEST_USER_B_EMAIL,
    password: process.env.TEST_USER_B_PASSWORD,
  });
  assert.ok(
    !loginA.error && !loginB.error && loginA.data.user && loginB.data.user,
    "Both test users must sign in",
  );
  assert.notEqual(
    loginA.data.user.id,
    loginB.data.user.id,
    "Test users must be distinct",
  );
  const refreshed = await a.auth.refreshSession();
  assert.ifError(refreshed.error);
  assert.ok(refreshed.data.session, "session refresh");
  const verified = await a.auth.getUser();
  assert.ifError(verified.error);
  assert.equal(verified.data.user.id, loginA.data.user.id, "verified identity");
  const created = await a
    .from("projects")
    .insert({ name: `Isolation test ${randomUUID()}` })
    .select("id,owner_id")
    .single();
  assert.ifError(created.error);
  projectId = created.data.id;
  assert.equal(created.data.owner_id, loginA.data.user.id);
  const cmd = (client, action, data) =>
    client.rpc("ticket_command", {
      p_project_id: projectId,
      p_action: action,
      p_data: data,
    });
  const batch = await cmd(a, "batch.create", { name: "First" });
  assert.ifError(batch.error);
  const nextBatch = await cmd(a, "batch.create", { name: "Second" });
  assert.ifError(nextBatch.error);
  const ticket = await cmd(a, "ticket.create", {
    title: "Test ticket",
    batch_id: batch.data.id,
  });
  assert.ifError(ticket.error);
  assert.equal(ticket.data.number, 1);
  const assigned = await cmd(a, "assignment.create", {
    ticket_id: ticket.data.id,
    assignee: "test",
  });
  assert.ifError(assigned.error);
  for (const table of [
    "projects",
    "batches",
    "tickets",
    "assignments",
    "activity_records",
  ]) {
    const col = table === "projects" ? "id" : "project_id";
    const own = await a.from(table).select("id").eq(col, projectId);
    const other = await b.from(table).select("id").eq(col, projectId);
    assert.ifError(own.error);
    assert.ok(own.data.length > 0, `${table}: owner access`);
    assert.ifError(other.error);
    assert.equal(other.data.length, 0, `${table}: cross-user read`);
  }
  assert.ok(
    (await cmd(b, "ticket.create", { title: "unauthorized" })).error,
    "cross-user command denied",
  );
  assert.ok(
    (
      await a
        .from("tickets")
        .insert({ project_id: projectId, number: 999, title: "bypass" })
    ).error,
    "direct insert denied",
  );
  assert.ok(
    (
      await a
        .from("projects")
        .update({ next_ticket_number: 1 })
        .eq("id", projectId)
    ).error,
    "counter update denied",
  );
  assert.ok(
    (await cmd(a, "batch.complete", { id: batch.data.id })).error,
    "incomplete batch denied",
  );
  const later = await cmd(a, "ticket.create", {
    title: "Later",
    batch_id: nextBatch.data.id,
  });
  assert.ifError(later.error);
  assert.ok(
    (
      await cmd(a, "ticket.update", {
        id: later.data.id,
        status: "in_progress",
      })
    ).error,
    "later batch locked",
  );
  assert.ifError(
    (await cmd(a, "ticket.update", { id: ticket.data.id, status: "closed" }))
      .error,
  );
  assert.ifError((await cmd(a, "batch.complete", { id: batch.data.id })).error);
  assert.ifError(
    (
      await cmd(a, "ticket.update", {
        id: later.data.id,
        status: "in_progress",
      })
    ).error,
  );
  const parallel = await Promise.all(
    Array.from({ length: 12 }, (_, i) =>
      cmd(a, "ticket.create", { title: `Concurrent ${i}` }),
    ),
  );
  for (const result of parallel) assert.ifError(result.error);
  assert.deepEqual(
    parallel.map((result) => result.data.number).sort((x, y) => x - y),
    Array.from({ length: 12 }, (_, i) => i + 3),
  );
  const anonymous = await anon
    .from("projects")
    .select("id")
    .eq("id", projectId);
  assert.ok(
    anonymous.error || anonymous.data.length === 0,
    "anonymous access denied",
  );
  console.log(
    "PASS: live sign-in, owner persistence, isolation and anonymous denial",
  );
} catch {
  console.error(
    "FAIL: live Supabase security test failed; inspect configuration and dedicated test users.",
  );
  process.exitCode = 1;
} finally {
  if (projectId) {
    const cleanup = await a
      .from("projects")
      .delete()
      .eq("id", projectId)
      .select("id");
    if (cleanup.error || cleanup.data?.length !== 1) {
      console.error(
        "FAIL: test project cleanup failed; inspect test user data.",
      );
      process.exitCode = 1;
    }
  }
  await Promise.all([a.auth.signOut(), b.auth.signOut()]);
}
