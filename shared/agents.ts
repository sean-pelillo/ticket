export const agentCatalog = [
  {
    id: "codex",
    name: "Codex",
    short: "CX",
    setup:
      "Run in your terminal. If the browser does not open, use the login command below.",
    command:
      "codex mcp add ticketconfig-hosted --url https://ticket-mcp.sean-962.workers.dev/mcp",
    remove: "codex mcp remove ticketconfig-hosted",
  },
  {
    id: "claude-code",
    name: "Claude Code",
    short: "CC",
    setup:
      "Run in your project. In Claude Code, open /mcp, select ticketconfig-hosted and authenticate.",
    command:
      "claude mcp add --transport http --scope local ticketconfig-hosted https://ticket-mcp.sean-962.workers.dev/mcp",
    remove: "claude mcp remove ticketconfig-hosted --scope local",
  },
  {
    id: "cursor",
    name: "Cursor",
    short: "CU",
    setup: "Merge into .cursor/mcp.json and enable the server in Cursor.",
    command:
      '{\n  "mcpServers": {\n    "ticketconfig-hosted": {\n      "url": "https://ticket-mcp.sean-962.workers.dev/mcp"\n    }\n  }\n}',
    remove: "Remove the entry from .cursor/mcp.json.",
  },
  {
    id: "copilot",
    name: "GitHub Copilot in VS Code",
    short: "GH",
    setup:
      "For this workspace, merge the entry into .vscode/mcp.json and select Start. Already connected? Run MCP: List Servers and use the saved name in the prompt below.",
    command:
      '{\n  "servers": {\n    "ticketconfig-hosted": {\n      "type": "http",\n      "url": "https://ticket-mcp.sean-962.workers.dev/mcp"\n    }\n  }\n}',
    remove:
      "Remove the server from the user or workspace MCP configuration where you added it.",
  },
  {
    id: "gemini",
    name: "Gemini CLI",
    short: "GE",
    setup:
      "Run in your terminal. Open Gemini CLI in a project you trust and run /mcp auth ticketconfig-hosted if prompted.",
    command:
      "gemini mcp add --scope user --transport http ticketconfig-hosted https://ticket-mcp.sean-962.workers.dev/mcp",
    remove: "gemini mcp remove --scope user ticketconfig-hosted",
  },
  {
    id: "other",
    name: "Other MCP client",
    short: "M",
    setup: "Choose Streamable HTTP with OAuth and enter the server URL.",
    command: "https://ticket-mcp.sean-962.workers.dev/mcp",
    remove: "Remove the server in your client.",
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
