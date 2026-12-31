import { cp, mkdir, rm } from "node:fs/promises";

// Preserve prototype bytes; Vite conversion is intentionally deferred to Batch 005.
await rm("public", { recursive: true, force: true });
await mkdir("public", { recursive: true });
await cp("index.html", "public/index.html");
console.log("Built the unchanged prototype into public/.");
