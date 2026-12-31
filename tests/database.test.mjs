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
    await db.exec(
      await readFile(
        "supabase/migrations/20261231224000_initial_schema.sql",
        "utf8",
      ),
    );
    await db.exec(
      `set role authenticated; select set_config('request.jwt.claim.sub', '${a}', false);`,
    );
    const project = (
      await db.query("insert into projects (name) values ('A') returning id")
    ).rows[0].id;
    const batch = (
      await db.query(
        "insert into batches (project_id, number, name) values ($1, 1, 'First') returning id",
        [project],
      )
    ).rows[0].id;
    const ticket = (
      await db.query(
        "insert into tickets (project_id, batch_id, number, title) values ($1, $2, 1, 'Test') returning id",
        [project, batch],
      )
    ).rows[0].id;
    await db.query(
      "insert into assignments (project_id, ticket_id, assignee) values ($1, $2, 'Agent')",
      [project, ticket],
    );
    await db.query(
      "insert into activity_records (project_id, ticket_id, action) values ($1, $2, 'created')",
      [project, ticket],
    );
    for (const table of [
      "projects",
      "batches",
      "tickets",
      "assignments",
      "activity_records",
    ]) {
      assert.equal(
        (await db.query(`select count(*)::int as count from ${table}`)).rows[0]
          .count,
        1,
      );
    }
    await db.exec(`select set_config('request.jwt.claim.sub', '${b}', false)`);
    for (const table of [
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
    assert.equal(
      (
        await db.query("delete from tickets where id = $1 returning id", [
          ticket,
        ])
      ).rows.length,
      0,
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
        "insert into tickets (project_id, batch_id, number, title) values ($1, $2, 1, 'cross project')",
        [projectB, batch],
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
