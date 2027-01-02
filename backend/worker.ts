import { agentCatalog } from "../shared/agents";
import { ticketFolder } from "../shared/folder";
import { assist, type AssistantEnv } from "./assistant";
import { github, type GitHubEnv } from "./github";
import { handleMcp } from "./mcp";
import { commands, runCommand, userClient, type Command } from "../shared/core";

interface Env extends GitHubEnv, AssistantEnv {
  HOSTED_MCP?: { fetch(request: Request): Promise<Response> };
  SUPABASE_URL: string;
  SUPABASE_PUBLISHABLE_KEY: string;
}
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const fail = (status: number, error: string) => json({ error }, status);

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY)
      return fail(503, "Service is not configured");
    const path = new URL(request.url).pathname.split("/").filter(Boolean);
    // The publishable key is designed for browser use. Serving it at runtime
    // avoids rebuilding static assets for each environment.
    if (
      path.length === 2 &&
      path[0] === "api" &&
      path[1] === "config" &&
      request.method === "GET"
    ) {
      return json({
        supabaseUrl: env.SUPABASE_URL,
        supabasePublishableKey: env.SUPABASE_PUBLISHABLE_KEY,
      });
    }
    if (new URL(request.url).pathname === "/api/github/callback")
      return github(request, env);
    const auth = /^Bearer\s+(\S+)$/i.exec(
      request.headers.get("authorization") ?? "",
    );
    if (!auth) return fail(401, "Authentication required");
    const client = userClient(
      env.SUPABASE_URL,
      env.SUPABASE_PUBLISHABLE_KEY,
      auth[1],
    );
    const verified = await client.auth.getUser(auth[1]);
    if (verified.error || !verified.data.user)
      return fail(401, "Authentication required");
    if (path.length === 1 && path[0] === "mcp") {
      return handleMcp(
        request,
        (apiPath, method, body) => {
          const headers = new Headers({ authorization: `Bearer ${auth[1]}` });
          if (body !== undefined)
            headers.set("content-type", "application/json");
          return this.fetch(
            new Request(new URL(apiPath, request.url), {
              method,
              headers,
              ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
            }),
            env,
          );
        },
        async (agent) => {
          const { error } = await client.from("agent_connections").upsert({
            owner_id: verified.data.user.id,
            agent_id: agent,
            last_seen: new Date().toISOString(),
          });
          if (error) throw error;
        },
      );
    }
    if (path[0] !== "api") return fail(404, "Not found");
    if (
      path.length === 2 &&
      path[1] === "agent-grants" &&
      ["GET", "POST"].includes(request.method)
    ) {
      if (!env.HOSTED_MCP) return fail(503, "Agent management unavailable");
      return env.HOSTED_MCP.fetch(
        new Request("https://ticket-mcp.sean-962.workers.dev/grants", {
          method: request.method,
          headers: {
            authorization: "Bearer " + auth[1],
            "content-type": "application/json",
          },
          body: request.method === "POST" ? request.body : undefined,
        }),
      );
    }
    if (path[1] === "github")
      return github(request, env, verified.data.user.id, client);
    try {
      if (
        path.length === 2 &&
        path[1] === "workspace" &&
        request.method === "GET"
      ) {
        const [projects, batches, tickets, activity, connections] =
          await Promise.all([
            client.from("projects").select("*").order("created_at"),
            client.from("batches").select("*").order("number"),
            client.from("tickets").select("*").order("number"),
            client.from("activity_records").select("*").order("created_at"),
            client
              .from("agent_connections")
              .select("agent_id,last_seen")
              .eq("owner_id", verified.data.user.id),
          ]);
        if (projects.error || batches.error || tickets.error || activity.error)
          return fail(500, "Unable to load workspace");
        return json({
          projects: projects.data,
          batches: batches.data,
          tickets: tickets.data,
          activity_records: activity.data,
          connections: connections.data,
        });
      }
      if (path[1] !== "projects") return fail(404, "Not found");
      if (path.length === 2 && request.method === "GET") {
        const result = await client
          .from("projects")
          .select("*")
          .order("created_at");
        return result.error
          ? fail(500, "Unable to load projects")
          : json(result.data);
      }
      if (path.length === 2 && request.method === "POST") {
        const data = await readBody(request);
        if (
          typeof data.name !== "string" ||
          !data.name.trim() ||
          data.name.length > 200
        )
          return fail(400, "Invalid project name");
        const metadata = readProjectMetadata(data);
        if (metadata === null) return fail(400, "Invalid project details");
        const result = await client
          .from("projects")
          .insert({ ...metadata, name: data.name.trim() })
          .select()
          .single();
        return result.error
          ? fail(500, "Unable to create project")
          : json(result.data, 201);
      }
      const id = path[2];
      if (!id || !uuid.test(id)) return fail(404, "Not found");
      if (
        path.length === 4 &&
        path[3] === "assistant" &&
        request.method === "POST"
      )
        return assist(
          env,
          client,
          verified.data.user.id,
          id,
          await readBody(request),
        );
      if (
        path.length === 5 &&
        path[3] === "tickets" &&
        request.method === "GET"
      ) {
        if (!uuid.test(path[4])) return fail(404, "Not found");
        const { data, error } = await client
          .from("tickets")
          .select(
            "id,project_id,batch_id,number,title,description,status,priority,type,acceptance_criteria,notes,blocker,test_result,updated_at,activity_records(action,text,created_at)",
          )
          .eq("project_id", id)
          .eq("id", path[4])
          .order("created_at", {
            referencedTable: "activity_records",
            ascending: false,
          })
          .limit(10, { referencedTable: "activity_records" })
          .maybeSingle();
        if (error) return fail(500, "Unable to load ticket");
        return data ? json(data) : fail(404, "Not found");
      }
      if (path.length === 3 && request.method === "GET") {
        const result = await client
          .from("projects")
          .select("*")
          .eq("id", id)
          .maybeSingle();
        if (result.error) return fail(500, "Unable to load project");
        return result.data ? json(result.data) : fail(404, "Not found");
      }
      if (path.length === 3 && request.method === "PATCH") {
        const data = await readBody(request);
        const changes: Record<string, unknown> = {};
        if ("name" in data) {
          if (
            typeof data.name !== "string" ||
            !data.name.trim() ||
            data.name.length > 200
          )
            return fail(400, "Invalid project name");
          changes.name = data.name.trim();
        }
        const metadata = readProjectMetadata(data);
        if (metadata === null) return fail(400, "Invalid project details");
        if ("defaultAgentId" in data) {
          const agent = data.defaultAgentId;
          if (
            typeof agent !== "string" ||
            (agent !== "" && !agentCatalog.some((item) => item.id === agent))
          )
            return fail(400, "Invalid coding agent");
          changes.default_agent_id = agent || null;
        }
        Object.assign(changes, metadata);
        if (!Object.keys(changes).length)
          return fail(400, "Invalid project details");
        const result = await client
          .from("projects")
          .update(changes)
          .eq("id", id)
          .select()
          .maybeSingle();
        if (result.error) return fail(500, "Unable to update project");
        return result.data ? json(result.data) : fail(404, "Not found");
      }
      if (path.length === 3 && request.method === "DELETE") {
        const result = await client
          .from("projects")
          .delete()
          .eq("id", id)
          .select("id")
          .maybeSingle();
        if (result.error) return fail(500, "Unable to delete project");
        return result.data ? json(result.data) : fail(404, "Not found");
      }
      if (
        path.length === 4 &&
        request.method === "GET" &&
        ["batches", "tickets", "assignments", "activity_records"].includes(
          path[3],
        )
      ) {
        const project = await client
          .from("projects")
          .select("id")
          .eq("id", id)
          .maybeSingle();
        if (project.error) return fail(500, "Unable to load project");
        if (!project.data) return fail(404, "Not found");
        const result = await client
          .from(path[3])
          .select("*")
          .eq("project_id", id)
          .order("created_at");
        return result.error
          ? fail(500, "Unable to load records")
          : json(result.data);
      }
      if (
        path.length === 4 &&
        path[3] === "commands" &&
        request.method === "POST"
      ) {
        const body = await readBody(request);
        if (
          typeof body.action !== "string" ||
          !commands.includes(body.action as Command) ||
          !body.data ||
          typeof body.data !== "object" ||
          Array.isArray(body.data)
        )
          return fail(400, "Invalid command");
        const result = await runCommand(
          client,
          id,
          body.action as Command,
          body.data as Record<string, unknown>,
        );
        if (!result.error) return json(result.data);
        if (result.error.code === "P0002") return fail(404, "Not found");
        if (result.error.code === "P0001")
          return fail(409, "Operation conflicts with batch state");
        if (
          ["22023", "22P02", "23502", "23514", "23505", "23503"].includes(
            result.error.code,
          )
        )
          return fail(400, "Invalid request");
        return fail(500, "Unable to perform operation");
      }
      return fail(404, "Not found");
    } catch {
      return fail(400, "Invalid request body");
    }
  },
};

async function readBody(request: Request): Promise<Record<string, unknown>> {
  const body = await request.text();
  if (body.length > 65536) throw new Error("Body too large");
  const data: unknown = JSON.parse(body);
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new Error("Invalid body");
  return data as Record<string, unknown>;
}

function readProjectMetadata(
  data: Record<string, unknown>,
): Record<string, string | null> | null {
  const changes: Record<string, string | null> = {};
  if ("repo" in data) {
    if (typeof data.repo !== "string") return null;
    const repo = data.repo.trim();
    if (repo && !/^[^/\s]+\/[^/\s]+$/.test(repo)) return null;
    if (repo.length > 200) return null;
    changes.repo = repo;
  }
  if ("branch" in data) {
    if (typeof data.branch !== "string") return null;
    const branch = data.branch.trim();
    if (!branch || branch.length > 200 || /\s/.test(branch)) return null;
    changes.branch = branch;
  }
  if ("folder" in data) {
    const folder = ticketFolder(data.folder);
    if (!folder) return null;
    changes.folder = folder;
  }
  if ("lastSynced" in data) {
    const value = data.lastSynced;
    if (value === null) changes.last_synced = null;
    else if (typeof value === "string" && !Number.isNaN(Date.parse(value)))
      changes.last_synced = new Date(value).toISOString();
    else return null;
  }
  return changes;
}
