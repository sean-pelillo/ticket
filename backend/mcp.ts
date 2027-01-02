import { identifyClient } from "../shared/agents";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { commands } from "../shared/core";

type Api = (path: string, method: string, body?: unknown) => Promise<Response>;

export async function handleMcp(
  request: Request,
  api: Api,
  onConnect?: (agent: string) => Promise<void>,
  grant?: { write: boolean; remove: boolean },
): Promise<Response> {
  // The endpoint is intended for non-browser agents using explicit credentials.
  if (request.headers.has("origin"))
    return new Response("Origin not allowed", { status: 403 });
  const server = new McpServer({ name: "ticketConfig", version: "1.0.0" });
  const call = async (path: string, method = "GET", body?: unknown) => {
    const response = await api(path, method, body);
    const result: unknown = await response.json();
    return {
      content: [{ type: "text" as const, text: JSON.stringify(result) }],
      ...(response.ok ? {} : { isError: true }),
    };
  };
  server.registerTool(
    "list_projects",
    {
      description: "List projects owned by the authenticated user.",
      inputSchema: {},
    },
    async () => call("/api/projects"),
  );
  if (!grant)
    server.registerTool(
      "create_project",
      {
        description: "Create a project owned by the authenticated user.",
        inputSchema: { name: z.string().min(1).max(200) },
      },
      async (input) => call("/api/projects", "POST", input),
    );
  server.registerTool(
    "list_records",
    {
      description:
        "List a project's batches, tickets, assignments, or activity records.",
      inputSchema: {
        project_id: z.string().uuid(),
        collection: z.enum([
          "batches",
          "tickets",
          "assignments",
          "activity_records",
        ]),
      },
    },
    async ({ project_id, collection }) =>
      call(`/api/projects/${project_id}/${collection}`),
  );
  server.registerTool(
    "get_ticket",
    {
      description:
        "Read one ticket and its ten latest activity records using the project and ticket UUIDs from a handoff.",
      annotations: { readOnlyHint: true },
      inputSchema: {
        project_id: z.string().uuid(),
        ticket_id: z.string().uuid(),
      },
    },
    async ({ project_id, ticket_id }) =>
      call(`/api/projects/${project_id}/tickets/${ticket_id}`),
  );
  if (!grant || grant.write)
    server.registerTool(
      "run_command",
      {
        description:
          "Run a project command. batch.create uses name and optional description; batch.update uses id and optional name/description; batch.complete and batch.delete use id. ticket.create uses title and optional batch_id, description, acceptance_criteria and status; ticket.update uses id and any of those fields (batch_id can be null); ticket.delete uses id. assignment.create and assignment.delete use ticket_id and assignee. Status is todo, in_progress, done or closed. Commands enforce ownership. Completed batches can reopen when work changes.",
        inputSchema: {
          project_id: z.string().uuid(),
          action: z.enum(
            grant && !grant.remove
              ? commands.filter((c) => !c.endsWith(".delete"))
              : commands,
          ),
          data: z.record(z.string(), z.unknown()),
        },
      },
      async ({ project_id, action, data }) =>
        call(`/api/projects/${project_id}/commands`, "POST", { action, data }),
    );
  const transport = new WebStandardStreamableHTTPServerTransport({
    enableJsonResponse: true,
  });
  await server.connect(transport);
  const response = await transport.handleRequest(request);
  const client = server.server.getClientVersion();
  if (response.ok && client && onConnect) {
    try {
      await onConnect(identifyClient(client.name));
    } catch {
      console.warn("Unable to record MCP connection");
    }
  }
  return response;
}
