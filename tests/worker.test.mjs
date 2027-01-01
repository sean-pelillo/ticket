/* global Request */
import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

test("Worker serves browser runtime config and requires auth elsewhere", async () => {
  const dir = await mkdtemp(join(tmpdir(), "ticket-worker-"));
  const output = join(dir, "worker.mjs");
  try {
    await build({
      entryPoints: ["backend/worker.ts"],
      outfile: output,
      bundle: true,
      platform: "node",
      format: "esm",
    });
    const { default: worker } = await import(pathToFileURL(output).href);
    const env = {
      SUPABASE_URL: "https://example.supabase.co",
      SUPABASE_PUBLISHABLE_KEY: "publishable-key",
    };
    const config = await worker.fetch(
      new Request("https://app.test/api/config"),
      env,
    );
    assert.equal(config.status, 200);
    assert.deepEqual(await config.json(), {
      supabaseUrl: "https://example.supabase.co",
      supabasePublishableKey: "publishable-key",
    });
    const unauthorized = await worker.fetch(
      new Request("https://app.test/api/workspace"),
      env,
    );
    assert.equal(unauthorized.status, 401);
    const unconfigured = await worker.fetch(
      new Request("https://app.test/api/config"),
      {},
    );
    assert.equal(unconfigured.status, 503);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
