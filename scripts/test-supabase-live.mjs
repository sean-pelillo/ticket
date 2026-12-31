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
  const batch = await a
    .from("batches")
    .insert({ project_id: projectId, number: 1, name: "Test batch" })
    .select("id")
    .single();
  assert.ifError(batch.error);
  const ticket = await a
    .from("tickets")
    .insert({
      project_id: projectId,
      batch_id: batch.data.id,
      number: 1,
      title: "Test ticket",
    })
    .select("id")
    .single();
  assert.ifError(ticket.error);
  assert.ifError(
    (
      await a.from("assignments").insert({
        project_id: projectId,
        ticket_id: ticket.data.id,
        assignee: "test",
      })
    ).error,
  );
  assert.ifError(
    (
      await a.from("activity_records").insert({
        project_id: projectId,
        ticket_id: ticket.data.id,
        action: "test",
      })
    ).error,
  );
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
    assert.equal(own.data.length, 1, `${table}: owner access`);
    assert.ifError(other.error);
    assert.equal(other.data.length, 0, `${table}: cross-user read`);
  }
  const update = await b
    .from("projects")
    .update({ name: "unauthorized" })
    .eq("id", projectId)
    .select("id");
  assert.ifError(update.error);
  assert.equal(update.data.length, 0, "cross-user update");
  const removal = await b
    .from("tickets")
    .delete()
    .eq("id", ticket.data.id)
    .select("id");
  assert.ifError(removal.error);
  assert.equal(removal.data.length, 0, "cross-user delete");
  assert.ok(
    (
      await b
        .from("projects")
        .insert({ name: "forged", owner_id: loginA.data.user.id })
    ).error,
    "forged owner rejected",
  );
  assert.ok(
    (
      await b
        .from("tickets")
        .insert({ project_id: projectId, number: 2, title: "forged" })
    ).error,
    "foreign project rejected",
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
