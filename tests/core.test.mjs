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
    await db.exec(`select set_config('request.jwt.claim.sub','${b}',false)`);
    await assert.rejects(cmd("ticket.create", { title: "unauthorized" }));
  } finally {
    await db.close();
  }
});
