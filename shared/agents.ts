export const agentCatalog = [
  {
    id: "codex",
    name: "Codex",
    short: "CX",
    setup: "Run the printed codex mcp add command, then restart Codex.",
    remove: "Run codex mcp remove ticketconfig.",
  },
  {
    id: "claude-code",
    name: "Claude Code",
    short: "CC",
    setup:
      "Run the printed claude mcp add command in your project, then run claude mcp list.",
    remove: "Run claude mcp remove ticketconfig --scope local in your project.",
  },
  {
    id: "cursor",
    name: "Cursor",
    short: "CU",
    setup:
      "Merge the mcpServers entry into .cursor/mcp.json and enable ticketconfig in Cursor.",
    remove: "Remove ticketconfig from .cursor/mcp.json.",
  },
  {
    id: "copilot",
    name: "GitHub Copilot",
    short: "GH",
    setup:
      "Merge the servers entry into .vscode/mcp.json and select Start above ticketconfig.",
    remove:
      "Stop ticketconfig in VS Code and remove its .vscode/mcp.json entry.",
  },
  {
    id: "gemini",
    name: "Gemini CLI",
    short: "GE",
    setup:
      "Merge the mcpServers entry into ~/.gemini/settings.json and restart Gemini CLI.",
    remove: "Remove ticketconfig from ~/.gemini/settings.json.",
  },
  {
    id: "other",
    name: "Other MCP client",
    short: "M",
    setup:
      "Add the printed Node command and arguments to a trusted stdio MCP client. Restart the client.",
    remove: "Remove the ticketconfig server from the client's settings.",
  },
];

// Names are client-reported display hints, never authorization credentials.
export function identifyClient(name: string) {
  if (/codex/i.test(name)) return "codex";
  if (/claude/i.test(name)) return "claude-code";
  if (/cursor/i.test(name)) return "cursor";
  if (/copilot|visual studio code|vs[ -]?code/i.test(name)) return "copilot";
  if (/gemini/i.test(name)) return "gemini";
  return "other";
}
