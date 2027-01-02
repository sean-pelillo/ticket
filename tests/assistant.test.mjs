import { test } from "node:test";
import assert from "node:assert/strict";
import { assist } from "../backend/assistant.ts";

const ticketId = "8ba01da0-dca1-44e2-84f4-254035ecd349";
const question = "What is blocked?";
function fixture() {
  const calls = [];
  const tables = {
    projects: [
      { id: "p", owner_id: "owner", name: "Project", repo: "private" },
    ],
    tickets: [
      {
        id: ticketId,
        project_id: "p",
        number: 1,
        title: "Task",
        notes: "private",
        description: "details",
        blocker: "fixture",
      },
    ],
    batches: [],
  };
  const db = {
    from(table) {
      let rows = tables[table],
        fields;
      return {
        select(names) {
          fields = names.split(",");
          return this;
        },
        eq(key, value) {
          rows = rows.filter((r) => r[key] === value);
          return this;
        },
        order() {
          return this;
        },
        limit(n) {
          return {
            data: rows
              .slice(0, n)
              .map((r) => Object.fromEntries(fields.map((k) => [k, r[k]]))),
          };
        },
        maybeSingle() {
          return { data: this.limit(1).data[0] };
        },
      };
    },
  };
  const env = {
    AI_LIMIT: { limit: () => ({ success: true }) },
    AI: {
      run: (_, input) => {
        calls.push(input);
        return "stream";
      },
    },
  };
  return {
    calls,
    env,
    send: (body, user = "owner") => assist(env, db, user, "p", body),
  };
}
test("assistant rejects untrusted context, inaccessible records and excessive usage before inference", async () => {
  const { send, calls, env } = fixture();
  assert.equal((await send({ question, records: [] })).status, 400);
  assert.equal((await send({ question: "a".repeat(1201) })).status, 400);
  assert.equal((await send({ question }, "other")).status, 404);
  assert.equal(
    (await send({ question, ticketId: ticketId.replace("8b", "ab") })).status,
    404,
  );
  env.AI_LIMIT.limit = () => ({ success: false });
  assert.equal((await send({ question })).status, 429);
  delete env.AI_LIMIT;
  assert.equal((await send({ question })).status, 503);
  assert.equal(calls.length, 0);
});
test("assistant allows only scoped fields and handles provider failure", async () => {
  const { send, calls, env } = fixture();
  for (const body of [{ question }, { question, ticketId }]) {
    const response = await send(body);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const input = calls.at(-1);
    assert.equal(input.stream, true);
    assert.doesNotMatch(input.messages[1].content, /private/);
    const data = JSON.parse(input.messages[1].content);
    assert.equal(
      data.records.tickets[0].description,
      body.ticketId ? "details" : undefined,
    );
  }
  env.AI.run = () => {
    throw Error("private");
  };
  const failed = await send({ question });
  assert.equal(failed.status, 503);
  assert.doesNotMatch(await failed.text(), /private/);
});
