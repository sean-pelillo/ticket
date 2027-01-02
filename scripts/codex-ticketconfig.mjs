import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { credentialsForAgent } from "./mcp-credentials.mjs";
try {
  await credentialsForAgent();
  const script = fileURLToPath(
    new URL("./ticketconfig-mcp.mjs", import.meta.url),
  );
  const args = [
    "-c",
    'mcp_servers.ticketconfig.command="node"',
    "-c",
    "mcp_servers.ticketconfig.args=" + JSON.stringify([script]),
    ...process.argv.slice(2),
  ];
  const child = spawn("codex", args, { stdio: "inherit" });
  child.on("error", () => {
    console.error("Could not start Codex. Check that its CLI is installed.");
    process.exitCode = 1;
  });
  child.on("exit", (code, signal) => {
    process.exitCode = code ?? (signal ? 1 : 0);
  });
} catch (error) {
  console.error(
    error instanceof Error ? error.message : "Unable to start Codex.",
  );
  process.exitCode = 1;
}
