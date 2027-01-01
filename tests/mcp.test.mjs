/* global Request, Response */

import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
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
    const client = new Client({ name: "test-client", version: "1" });
    const transport = new StreamableHTTPClientTransport(
      new URL("http://localhost/mcp"),
      { fetch: (url, init) => handleMcp(new Request(url, init), api) },
    );
    await client.connect(transport);
    const tools = await client.listTools();
    assert.deepEqual(
      tools.tools.map((t) => t.name),
      ["list_projects", "create_project", "list_records", "run_command"],
    );
    const projects = await client.callTool({
      name: "list_projects",
      arguments: {},
    });
    assert.equal(JSON.parse(projects.content[0].text)[0].name, "Project");
    const project_id = "11111111-1111-4111-8111-111111111111";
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
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
