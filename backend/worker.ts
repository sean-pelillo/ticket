import { handleMcp } from "./mcp";
import { commands, runCommand, userClient, type Command } from "../shared/core";

interface Env {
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
    const path = new URL(request.url).pathname.split("/").filter(Boolean);
    if (path.length === 1 && path[0] === "mcp") {
      return handleMcp(request, (apiPath, method, body) => {
        const headers = new Headers({ authorization: `Bearer ${auth[1]}` });
        if (body !== undefined) headers.set("content-type", "application/json");
        return this.fetch(
          new Request(new URL(apiPath, request.url), {
            method,
            headers,
            ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
          }),
          env,
        );
      });
    }
    if (path[0] !== "api" || path[1] !== "projects")
      return fail(404, "Not found");
    try {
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
        const result = await client
          .from("projects")
          .insert({ name: data.name.trim() })
          .select()
          .single();
        return result.error
          ? fail(500, "Unable to create project")
          : json(result.data, 201);
      }
      const id = path[2];
      if (!id || !uuid.test(id)) return fail(404, "Not found");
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
        if (
          typeof data.name !== "string" ||
          !data.name.trim() ||
          data.name.length > 200
        )
          return fail(400, "Invalid project name");
        const result = await client
          .from("projects")
          .update({ name: data.name.trim() })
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
