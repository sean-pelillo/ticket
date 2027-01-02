import { rm } from "node:fs/promises";
import { sessionPath } from "./mcp-credentials.mjs";
await rm(sessionPath, { force: true });
console.log(
  "Cleared the saved ticketConfig session for local MCP clients. Browser sign-in is unchanged.",
);
