import { fileURLToPath } from "node:url";
const script = fileURLToPath(
  new URL("./ticketconfig-mcp.mjs", import.meta.url),
);
const quote = (value) => "'" + value.replaceAll("'", "'\\''") + "'";
const command = quote(process.execPath) + " " + quote(script);
const config = { command: process.execPath, args: [script] };
console.log(`Run in a trusted project. Choose one client. These commands only print here.
Codex (user-wide registration)
codex mcp add ticketconfig -- ${command}
Claude Code (local project)
claude mcp add --transport stdio --scope local ticketconfig -- ${command}
Cursor (.cursor/mcp.json) or Gemini CLI (~/.gemini/settings.json)
${JSON.stringify({ mcpServers: { ticketconfig: config } }, null, 2)}
VS Code Copilot (.vscode/mcp.json)
${JSON.stringify({ servers: { ticketconfig: { type: "stdio", ...config } } }, null, 2)}
Merge with existing settings. Keep machine-specific paths private.`);
