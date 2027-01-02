import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

const a = "11111111-1111-4111-8111-111111111111";
const b = "22222222-2222-4222-8222-222222222222";

test("RLS isolates accounts and enforces ownership across related records", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon nologin;
      create role authenticated nologin;
      create schema auth;
      create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
      $$;
      grant usage on schema auth to anon, authenticated;
      grant execute on function auth.uid() to anon, authenticated;
      insert into auth.users values ('${a}'), ('${b}');
    `);
    for (const name of [
      "20261231224000_initial_schema.sql",
      "20261231230000_core_operations.sql",
      "20261231231000_batch_delete.sql",
      "20270101000000_batch_006_persistence.sql",
      "20270102000000_project_agent.sql",
      "20270102010000_agent_connections.sql",
    ]) {
      await db.exec(await readFile(`supabase/migrations/${name}`, "utf8"));
    }
    await db.exec(
      `set role authenticated; select set_config('request.jwt.claim.sub', '${a}', false);`,
    );
    const project = (
      await db.query("insert into projects (name) values ('A') returning id")
    ).rows[0].id;
    await db.query("update projects set default_agent_id='codex' where id=$1", [
      project,
    ]);
    await assert.rejects(
      db.query("update projects set default_agent_id='invalid' where id=$1", [
        project,
      ]),
    );
    await db.query("insert into agent_connections(agent_id) values ('codex')");
    await assert.rejects(
      db.query(
        "insert into agent_connections(agent_id,owner_id) values ('codex',$1)",
        [b],
      ),
    );
    const command = async (action, data = {}) =>
      (
        await db.query(
          "select public.ticket_command($1,$2,$3::jsonb) as result",
          [project, action, JSON.stringify(data)],
        )
      ).rows[0].result;
    const batch = await command("batch.create", { name: "First" });
    const ticket = await command("ticket.create", {
      title: "Test",
      batch_id: batch.id,
    });
    await command("assignment.create", {
      ticket_id: ticket.id,
      assignee: "Agent",
    });
    await db.query(
      "update projects set repo='owner/repo', branch='main', folder='tickets/' where id=$1",
      [project],
    );
    for (const [table, expected] of [
      ["projects", 1],
      ["agent_connections", 1],
      ["batches", 1],
      ["tickets", 1],
      ["assignments", 1],
      ["activity_records", 3],
    ]) {
      assert.equal(
        (await db.query(`select count(*)::int as count from ${table}`)).rows[0]
          .count,
        expected,
      );
    }
    await db.exec(`select set_config('request.jwt.claim.sub', '${b}', false)`);
    for (const table of [
      "agent_connections",
      "projects",
      "batches",
      "tickets",
      "assignments",
      "activity_records",
    ]) {
      assert.equal(
        (await db.query(`select count(*)::int as count from ${table}`)).rows[0]
          .count,
        0,
      );
    }
    assert.equal(
      (
        await db.query(
          "update projects set name = 'stolen' where id = $1 returning id",
          [project],
        )
      ).rows.length,
      0,
    );
    await assert.rejects(
      db.query("delete from tickets where id = $1 returning id", [ticket.id]),
    );
    await assert.rejects(
      db.query("insert into projects (name, owner_id) values ('forged', $1)", [
        a,
      ]),
    );
    await assert.rejects(
      db.query(
        "insert into tickets (project_id, number, title) values ($1, 2, 'foreign')",
        [project],
      ),
    );
    await assert.rejects(
      db.query(
        "insert into activity_records (project_id, owner_id, action) values ($1, $2, 'forged')",
        [project, a],
      ),
    );
    const projectB = (
      await db.query("insert into projects (name) values ('B') returning id")
    ).rows[0].id;
    await assert.rejects(
      db.query(
        "select public.ticket_command($1,'ticket.create',$2::jsonb) as result",
        [projectB, JSON.stringify({ title: "cross", batch_id: batch.id })],
      ),
    );
    await db.exec("reset role; set role anon");
    await assert.rejects(db.query("select * from projects"));
    await assert.rejects(
      db.query("insert into projects (name) values ('anonymous')"),
    );
  } finally {
    await db.close();
  }
});
