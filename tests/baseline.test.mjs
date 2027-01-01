import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("production entry loads bundled assets and preserves the Stitch reference", async () => {
  const html = await readFile("public/index.html", "utf8");
  const assets = Array.from(
    html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g),
    (match) => match[1],
  );
  for (const extension of [".js", ".css"]) {
    const asset = assets.find((path) => path.endsWith(extension));
    assert.ok(asset);
    assert.ok((await readFile("public" + asset)).length);
  }
  const { createHash } = await import("node:crypto");
  assert.equal(
    createHash("sha256")
      .update(await readFile("prototypes/v0.2.html"))
      .digest("hex"),
    "475526fafcad70a9631b9f28b9c17bfad62dda473b5cd8d96d41089bce8fcfc1",
  );
});

test("static asset configuration disables preview URLs", async () => {
  const config = JSON.parse(await readFile("wrangler.jsonc", "utf8"));
  assert.equal(config.assets.directory, "./public");
  assert.equal(config.preview_urls, false);
});
