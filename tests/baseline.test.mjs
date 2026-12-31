import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("build contains the exact prototype and no extra assets", async () => {
  const { readdir } = await import("node:fs/promises");
  assert.deepEqual(await readdir("public"), ["index.html"]);
  assert.deepEqual(
    await readFile("public/index.html"),
    await readFile("index.html"),
  );
});

test("static asset configuration disables preview URLs", async () => {
  const config = JSON.parse(await readFile("wrangler.jsonc", "utf8"));
  assert.equal(config.assets.directory, "./public");
  assert.equal(config.preview_urls, false);
});
