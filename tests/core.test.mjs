import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

test("core commands enforce sequencing, locks, ownership and protected writes", async () => {
  const db = new PGlite();
  const a = "11111111-1111-4111-8111-111111111111";
  const b = "22222222-2222-4222-8222-222222222222";
  try {
    await db.exec(`create role anon nologin; create role authenticated nologin;
      create schema auth; create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      grant usage on schema auth to authenticated; grant execute on function auth.uid() to authenticated;
      insert into auth.users values ('${a}'), ('${b}');`);
    for (const name of [
      "20261231224000_initial_schema.sql",
      "20261231230000_core_operations.sql",
      "20261231231000_batch_delete.sql",
      "20270101000000_batch_006_persistence.sql",
    ]) {
      await db.exec(await readFile(`supabase/migrations/${name}`, "utf8"));
    }
    await db.exec(
      `set role authenticated; select set_config('request.jwt.claim.sub','${a}',false);`,
    );
    const p = (
      await db.query(
        "insert into projects(name) values ('Project') returning id",
      )
    ).rows[0].id;
    const cmd = async (action, data = {}) =>
      (
        await db.query(
          "select public.ticket_command($1,$2,$3::jsonb) as result",
          [p, action, JSON.stringify(data)],
        )
      ).rows[0].result;
    const one = await cmd("batch.create", { name: "one" }),
      two = await cmd("batch.create", { name: "two" });
    assert.equal(one.number, 1);
    assert.equal(two.number, 2);
    const backlog = await cmd("ticket.create", { title: "Backlog" });
    const t = await cmd("ticket.create", { title: "First", batch_id: one.id });
    const later = await cmd("ticket.create", {
      title: "Later",
      batch_id: two.id,
    });
    assert.deepEqual([backlog.number, t.number, later.number], [1, 2, 3]);
    await assert.rejects(
      cmd("ticket.update", { id: later.id, status: "in_progress" }),
    );
    await assert.rejects(cmd("batch.complete", { id: one.id }));
    await cmd("ticket.update", {
      id: t.id,
      status: "closed",
      acceptance_criteria: [{ text: "test", done: true }],
    });
    await cmd("batch.complete", { id: one.id });
    await assert.rejects(cmd("ticket.update", { id: t.id, status: "todo" }));
    assert.equal(
      (await cmd("ticket.update", { id: later.id, status: "in_progress" }))
        .status,
      "in_progress",
    );
    const deleted = await db.query(
      "select public.ticket_delete_batch($1,$2) as result",
      [p, two.id],
    );
    assert.equal(deleted.rows[0].result.id, two.id);
    assert.equal(
      (await db.query("select batch_id from tickets where id=$1", [later.id]))
        .rows[0].batch_id,
      null,
    );
    await assert.rejects(
      db.query("select public.ticket_delete_batch($1,$2)", [p, one.id]),
    );
    await assert.rejects(
      db.query(
        "insert into tickets(project_id,number,title) values ($1,10,'bypass')",
        [p],
      ),
    );
    await assert.rejects(
      db.query("update projects set next_ticket_number=1 where id=$1", [p]),
    );
    await db.query(
      "update projects set repo=$2, branch=$3, folder=$4 where id=$1",
      [p, "owner/repo", "develop", "tickets/"],
    );
    assert.deepEqual(
      (
        await db.query(
          "select repo, branch, folder from projects where id=$1",
          [p],
        )
      ).rows[0],
      { repo: "owner/repo", branch: "develop", folder: "tickets/" },
    );
    await assert.rejects(
      db.query(
        "insert into tickets(project_id, number, title, position) values ($1, 20, 'bad', 0)",
        [p],
      ),
    );
    const detailed = await cmd("ticket.create", {
      title: "Detailed",
      type: "Bug",
      priority: "High",
      notes: "Initial note",
      blocker: "Waiting",
      execution: { state: "Running", agentId: "codex" },
      test_result: "3/4 passing",
      position: 7,
      acceptance_criteria: [{ text: "works", done: false }],
      activity: "Created detailed ticket",
    });
    assert.equal(detailed.type, "Bug");
    assert.equal(detailed.priority, "High");
    assert.equal(detailed.notes, "Initial note");
    assert.equal(detailed.blocker, "Waiting");
    assert.deepEqual(detailed.execution, {
      state: "Running",
      agentId: "codex",
    });
    assert.equal(detailed.test_result, "3/4 passing");
    assert.equal(detailed.position, 7);
    const updated = await cmd("ticket.update", {
      id: detailed.id,
      notes: "Updated note",
      blocker: "",
      position: 2,
      activity: "Refined details",
    });
    assert.equal(updated.notes, "Updated note");
    assert.equal(updated.blocker, null);
    assert.equal(updated.position, 2);
    const silent = await cmd("ticket.update", {
      id: detailed.id,
      position: 4,
      silent: true,
    });
    assert.equal(silent.position, 4);
    const activity = (
      await db.query(
        "select text from activity_records where ticket_id=$1 order by created_at",
        [detailed.id],
      )
    ).rows.map((row) => row.text);
    assert.deepEqual(activity, ["Created detailed ticket", "Refined details"]);
    await db.exec(`select set_config('request.jwt.claim.sub','${b}',false)`);
    await assert.rejects(cmd("ticket.create", { title: "unauthorized" }));
  } finally {
    await db.close();
  }
});
