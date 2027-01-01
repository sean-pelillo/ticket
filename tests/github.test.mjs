/* global Request,Response */
import { Buffer } from "node:buffer";
import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
test("GitHub callback binds discovery to the initiating account", async (t) => {
  const result = await build({
    entryPoints: ["backend/github.ts"],
    write: false,
    bundle: true,
    platform: "node",
    format: "esm",
  });
  const { github } = await import(
    "data:text/javascript," + encodeURIComponent(result.outputFiles[0].text)
  );
  const env = {
    GITHUB_CLIENT_ID: "app",
    GITHUB_CLIENT_SECRET: "secret",
    GITHUB_APP_SLUG: "demo",
  };
  const call = (action, cookie = "", user = "one") =>
    github(
      new Request("https://test.dev/api/github/" + action, {
        method: action.startsWith("callback") ? "GET" : "POST",
        headers: { cookie },
        body:
          action === "branches"
            ? JSON.stringify({ repo: "demo/test" })
            : undefined,
      }),
      env,
      user,
    );
  const cookie = (r) => r.headers.get("set-cookie").split(";")[0];
  const start = await call("start");
  const state = new URL((await start.json()).url).searchParams.get("state");
  assert.ok(state);
  let revoked = false;
  const mock = t.mock.method(globalThis, "fetch", async (url, opts) => {
    if (url.endsWith("access_token")) {
      assert.ok(opts.body.get("code_verifier"));
      return Response.json({ access_token: "private-token" });
    }
    assert.equal(opts.headers.Authorization, "Bearer private-token");
    if (revoked) return new Response(null, { status: 401 });
    if (url.includes("/branches"))
      return Response.json([{ name: "feature/test" }]);
    if (url.includes("/repositories"))
      return Response.json({
        repositories: [{ full_name: "demo/test", default_branch: "main" }],
      });
    return Response.json({ installations: [{ id: 42 }] });
  });
  assert.equal(
    (await call("callback?state=wrong&code=x", cookie(start))).headers.get(
      "location",
    ),
    "/#github-cancelled",
  );
  assert.equal(mock.mock.callCount(), 0);
  const session = cookie(
    await call("callback?state=" + state + "&code=x", cookie(start)),
  );
  assert.ok(!session.includes("private-token"));
  assert.deepEqual(await (await call("repositories", session, "two")).json(), {
    authorized: false,
  });
  assert.equal(mock.mock.callCount(), 1);
  assert.equal(
    (await (await call("repositories", session)).json()).repos[0].name,
    "demo/test",
  );
  assert.deepEqual((await (await call("branches", session)).json()).branches, [
    "feature/test",
  ]);
  revoked = true;
  assert.deepEqual(await (await call("branches", session)).json(), {
    authorized: false,
  });
});
test("preview is read-only, write-back guards the branch and retries preserve remote edits", async (t) => {
  const built = await build({
    entryPoints: ["backend/sync.ts"],
    bundle: true,
    write: false,
    platform: "node",
    format: "esm",
  });
  const { sync, markdown } = await import(
    "data:text/javascript," + encodeURIComponent(built.outputFiles[0].text)
  );
  const projectId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const p = {
    id: projectId,
    repo: "demo/test",
    branch: "main",
    folder: "tickets/",
    next_ticket_number: 2,
    github_base: {},
  };
  const row = {
    id: "1",
    number: 1,
    title: "Test",
    status: "todo",
    type: "Feature",
    priority: "Medium",
    notes: "",
    blocker: null,
    description: "Café",
    test_result: "Not run",
    acceptance_criteria: [],
  };
  let file = "",
    commits = 0,
    head = "abc";
  const client = {
    from() {
      return this;
    },
    select() {
      return this;
    },
    eq() {
      return this;
    },
    order() {
      return this;
    },
    single() {
      return { data: p };
    },
    limit() {
      return { data: [row] };
    },
    rpc(_, args) {
      p.github_base = args.p_base;
      return {};
    },
  };
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("/graphql")) {
      const { input } = JSON.parse(options.body).variables;
      assert.equal(input.expectedHeadOid, head);
      const [change] = input.fileChanges.additions;
      assert.equal(change.path, "tickets/00001.md");
      file = Buffer.from(change.contents, "base64").toString();
      commits++;
      return Response.json({
        data: { createCommitOnBranch: { commit: { oid: "new" } } },
      });
    }
    if (url.includes("/branches/"))
      return Response.json({ commit: { sha: head } });
    if (url.includes("/commits/"))
      return Response.json({ tree: { sha: "root" } });
    if (url.endsWith("/trees/root"))
      return Response.json({
        tree: [{ path: "tickets", mode: "040000", sha: "dir" }],
      });
    if (url.endsWith("/trees/dir"))
      return Response.json({
        tree: file
          ? [
              {
                path: "00001.md",
                mode: "100644",
                sha: "blob",
                size: file.length,
              },
            ]
          : [],
      });
    return Response.json({ content: Buffer.from(file).toString("base64") });
  });
  const run = (revision) => sync(client, "test", { projectId, revision });
  const plan = await run();
  assert.deepEqual(plan.push, ["00001.md"]);
  assert.equal(commits, 0);
  head = "xyz";
  assert.ok((await run(plan.revision)).error);
  assert.equal(commits, 0);
  assert.ok((await run((await run()).revision)).done);
  assert.equal(file, markdown(row));
  assert.deepEqual((await run()).push, []);
  file = file.replace("Café", "Remote");
  assert.deepEqual((await run()).pull, ["00001.md"]);
  row.description = "Local";
  assert.deepEqual((await run()).conflicts, ["00001.md"]);
  file = "";
  assert.deepEqual((await run()).conflicts, ["00001.md"]);
  assert.equal(commits, 1);
});
