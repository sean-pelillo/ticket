/* global Request, Response */

import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdtemp, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

test("MCP client discovers tools and forwards commands and errors to the API", async () => {
  const dir = await mkdtemp(join(tmpdir(), "ticket-mcp-"));
  const output = join(dir, "mcp.mjs");
  try {
    await build({
      entryPoints: ["backend/mcp.ts"],
      outfile: output,
      bundle: true,
      platform: "node",
      format: "esm",
    });
    const { handleMcp } = await import(pathToFileURL(output).href);
    const calls = [];
    const api = async (path, method, body) => {
      calls.push({ path, method, body });
      return Response.json(
        method === "POST"
          ? { error: "Operation conflicts with batch state" }
          : [{ name: "Project" }],
        { status: method === "POST" ? 409 : 200 },
      );
    };
    const connected = [];
    const client = new Client({ name: "codex-mcp-client", version: "1" });
    const transport = new StreamableHTTPClientTransport(
      new URL("http://localhost/mcp"),
      {
        fetch: (url, init) =>
          handleMcp(new Request(url, init), api, async (agent) => {
            connected.push(agent);
          }),
      },
    );
    await client.connect(transport);
    const tools = await client.listTools();
    assert.deepEqual(
      tools.tools.map((t) => t.name),
      [
        "list_projects",
        "create_project",
        "list_records",
        "get_ticket",
        "run_command",
      ],
    );
    const projects = await client.callTool({
      name: "list_projects",
      arguments: {},
    });
    assert.equal(JSON.parse(projects.content[0].text)[0].name, "Project");
    const project_id = "11111111-1111-4111-8111-111111111111";
    const ticket_id = "22222222-2222-4222-8222-222222222222";
    await client.callTool({
      name: "get_ticket",
      arguments: { project_id, ticket_id },
    });
    assert.deepEqual(calls.at(-1), {
      path: `/api/projects/${project_id}/tickets/${ticket_id}`,
      method: "GET",
      body: undefined,
    });
    const result = await client.callTool({
      name: "run_command",
      arguments: {
        project_id,
        action: "ticket.create",
        data: { title: "Example" },
      },
    });
    assert.equal(result.isError, true);
    assert.deepEqual(calls.at(-1), {
      path: `/api/projects/${project_id}/commands`,
      method: "POST",
      body: { action: "ticket.create", data: { title: "Example" } },
    });
    assert.equal(
      (
        await handleMcp(
          new Request("http://localhost/mcp", {
            headers: { origin: "https://example.com" },
          }),
          api,
        )
      ).status,
      403,
    );
    await client.close();
    assert.deepEqual(connected, ["codex"]);

    // Bundle in isolation so the bridge can only read synthetic credentials.
    await mkdir(join(dir, "scripts"));
    await mkdir(join(dir, "docs"));
    await writeFile(
      join(dir, "docs/batch-004.md"),
      'CF-Access-Client-Id="demo"\nCF-Access-Client-Secret="example"',
    );
    await writeFile(
      join(dir, ".dev.vars.ticketconfig-session"),
      JSON.stringify({
        access_token: "test",
        expires_at: Date.now() / 1000 + 60,
      }),
    );
    const bridge = join(dir, "scripts/bridge.mjs");
    await build({
      entryPoints: ["scripts/ticketconfig-mcp.mjs"],
      outfile: bridge,
      bundle: true,
      platform: "node",
      format: "esm",
      banner: {
        js: `
    import {handleMcp} from "../mcp.mjs";
    globalThis.fetch=async(url,init)=>{
      const request=new Request(url,init);
      if(request.headers.get("authorization")!=="Bearer test"||request.headers.get("CF-Access-Client-Secret")!=="example"||init.redirect!=="error")throw Error();
      return handleMcp(request,async()=>Response.json([{name:"Bridge project"}]));
    };`,
      },
    });
    const local = new Client({ name: "stdio-test", version: "1" });
    try {
      await local.connect(
        new StdioClientTransport({ command: process.execPath, args: [bridge] }),
      );
      assert.equal((await local.listTools()).tools.length, 5);
      const listed = await local.callTool({
        name: "list_projects",
        arguments: {},
      });
      assert.equal(
        JSON.parse(listed.content[0].text)[0].name,
        "Bridge project",
      );
    } finally {
      await local.close();
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
