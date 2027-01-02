/* global structuredClone */
import { randomUUID } from "node:crypto";

const json = (route, status, body) =>
  route.fulfill({
    status,
    contentType: "application/json",
    body: body === undefined ? "" : JSON.stringify(body),
  });

const user = {
  id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  aud: "authenticated",
  role: "authenticated",
  email: "demo@example.invalid",
  user_metadata: {
    first_name: "Demo",
    last_name: "User",
    full_name: "Demo User",
  },
  app_metadata: {},
  created_at: "2027-01-01T00:00:00.000Z",
};

export function makeSession() {
  const now = Math.floor(Date.now() / 1000);
  return {
    access_token: "mock-access-token",
    token_type: "bearer",
    expires_in: 86400,
    expires_at: now + 86400,
    refresh_token: "mock-refresh-token",
    user,
  };
}
export const storageKey = "sb-mock-auth-token";

/** In-memory API used by browser tests; mirrors the Worker contract. */
export function createMockBackend(fixture) {
  let grants = [
    {
      id: "demo",
      metadata: { name: "Example project", client: "Example client" },
      scope: ["tickets:read"],
    },
  ];
  const state = structuredClone(fixture);
  state.connections = [];
  let forceUnauthorized = false;
  let seq = 1;
  let ticketNumber = Math.max(
    0,
    ...state.tickets.map((ticket) => ticket.number || 0),
  );
  const timestamp = () =>
    new Date(Date.UTC(2027, 0, 1, 12, 0, seq++)).toISOString();
  const activity = (projectId, ticketId, action, text) => {
    state.activity_records.push({
      id: randomUUID(),
      project_id: projectId,
      ticket_id: ticketId,
      action,
      text,
      created_at: timestamp(),
    });
  };

  async function handleApi(route, url, method) {
    const path = url.pathname.split("/").filter(Boolean);
    if (path.length === 2 && path[1] === "config" && method === "GET")
      return json(route, 200, {
        supabaseUrl: "https://mock.supabase.co",
        supabasePublishableKey: "mock-publishable-key",
      });
    if (path.length === 2 && path[1] === "workspace" && method === "GET")
      return forceUnauthorized
        ? json(route, 401, { error: "Authentication required" })
        : json(route, 200, state);
    if (path[1] === "agent-grants") {
      if (method === "POST") {
        grants = grants.filter(
          (g) => g.id !== route.request().postDataJSON().grant,
        );
        return json(route, 200, { revoked: true });
      }
      return json(route, 200, grants);
    }
    if (path[1] === "github" && path[2] === "sync")
      return forceUnauthorized
        ? json(route, 401, { error: "Session expired" })
        : json(
            route,
            200,
            route.request().postDataJSON().revision
              ? { done: true }
              : {
                  revision: "test",
                  push: ["00001.md"],
                  pull: [],
                  conflicts: [],
                  repo: "demo/test-project",
                  branch: "feature/test",
                  folder: "tickets/",
                },
          );
    if (path[1] === "github")
      return json(route, 200, {
        authorized: true,
        install: "https://github.com/apps/demo/installations/new",
        repos: [...state.projects, { repo: "demo/test-project" }].map((p) => ({
          name: p.repo,
          branch: "main",
        })),
        branches: ["main", "feature/test"],
      });
    if (path[3] === "assistant")
      return route.fulfill({
        status: 200,
        contentType: "text/event-stream",
        body: 'data: {"choices":[{"delta":{"content":"Review "}}]}\n\ndata: {"response":"blockers."}\n\ndata: [DONE]\n\n',
      });
    if (path[1] !== "projects") return json(route, 404, { error: "Not found" });
    if (path.length === 2 && method === "GET")
      return json(route, 200, state.projects);
    if (path.length === 2 && method === "POST") {
      const data = route.request().postDataJSON() || {};
      if (typeof data.name !== "string" || !data.name.trim())
        return json(route, 400, { error: "Invalid project name" });
      const project = {
        id: randomUUID(),
        name: data.name.trim(),
        repo: data.repo || "",
        branch: data.branch || "main",
        folder: data.folder || "tickets/",
        last_synced: null,
        created_at: timestamp(),
        next_batch_number: 1,
        next_ticket_number: 1,
      };
      state.projects.push(project);
      return json(route, 201, project);
    }
    const projectId = path[2];
    const project = state.projects.find((item) => item.id === projectId);
    if (!project) return json(route, 404, { error: "Not found" });
    if (path.length === 3 && method === "GET") return json(route, 200, project);
    if (path.length === 3 && method === "PATCH") {
      const data = route.request().postDataJSON() || {};
      if ("defaultAgentId" in data)
        project.default_agent_id = data.defaultAgentId;
      if ("name" in data) project.name = String(data.name).trim();
      if ("repo" in data) project.repo = String(data.repo).trim();
      if ("branch" in data) project.branch = String(data.branch).trim();
      if ("folder" in data) {
        const folder = String(data.folder).trim();
        project.folder = folder.endsWith("/") ? folder : folder + "/";
      }
      if ("lastSynced" in data)
        project.last_synced =
          data.lastSynced === null
            ? null
            : new Date(data.lastSynced).toISOString();
      return json(route, 200, project);
    }
    if (path.length === 4 && path[3] === "commands" && method === "POST") {
      const body = route.request().postDataJSON() || {};
      const action = body.action;
      const data = body.data || {};
      const projectTickets = state.tickets.filter(
        (ticket) => ticket.project_id === projectId,
      );
      const projectBatches = state.batches.filter(
        (batch) => batch.project_id === projectId,
      );
      if (action === "batch.create") {
        if (!data.name?.trim())
          return json(route, 400, { error: "Invalid request" });
        const batch = {
          id: randomUUID(),
          project_id: projectId,
          number: project.next_batch_number,
          name: data.name.trim(),
          description: data.description || "",
          status: "open",
          created_at: timestamp(),
        };
        project.next_batch_number += 1;
        state.batches.push(batch);
        activity(projectId, null, "batch.created", "Batch created");
        return json(route, 200, batch);
      }
      if (action === "batch.update") {
        const batch = projectBatches.find((item) => item.id === data.id);
        if (!batch) return json(route, 404, { error: "Not found" });
        if (data.name !== undefined) batch.name = data.name;
        if (data.description !== undefined)
          batch.description = data.description;
        activity(projectId, null, "batch.updated", "Batch updated");
        return json(route, 200, batch);
      }
      if (action === "batch.complete") {
        const batch = projectBatches.find((item) => item.id === data.id);
        if (!batch) return json(route, 404, { error: "Not found" });
        const items = projectTickets.filter(
          (ticket) => ticket.batch_id === batch.id,
        );
        if (!items.length || items.some((ticket) => ticket.status !== "closed"))
          return json(route, 409, {
            error: "Operation conflicts with batch state",
          });
        batch.status = "completed";
        activity(projectId, null, "batch.completed", "Batch completed");
        return json(route, 200, batch);
      }
      if (action === "batch.delete") {
        const index = projectBatches.findIndex((item) => item.id === data.id);
        if (index < 0) return json(route, 404, { error: "Not found" });
        for (const ticket of projectTickets)
          if (ticket.batch_id === data.id) ticket.batch_id = null;
        state.batches.splice(state.batches.indexOf(projectBatches[index]), 1);
        activity(projectId, null, "batch.deleted", "Batch deleted");
        return json(route, 200, { id: data.id });
      }
      if (action === "ticket.create") {
        if (!data.title?.trim() || !data.description?.trim())
          return json(route, 400, { error: "Invalid request" });
        const batch = data.batch_id
          ? projectBatches.find((item) => item.id === data.batch_id)
          : null;
        if (data.batch_id && !batch)
          return json(route, 404, { error: "Not found" });
        if (batch && data.status !== "closed") batch.status = "open";
        const number = project.next_ticket_number;
        project.next_ticket_number += 1;
        ticketNumber = Math.max(ticketNumber, number);
        const ticket = {
          id: randomUUID(),
          project_id: projectId,
          batch_id: data.batch_id || null,
          number,
          title: data.title.trim(),
          description: data.description,
          acceptance_criteria: data.acceptance_criteria || [],
          status: data.status || "todo",
          type: data.type || "Feature",
          notes: data.notes || "",
          blocker: data.blocker || null,
          priority: data.priority || "Medium",
          execution: data.execution ?? null,
          test_result: data.test_result || "Not run",
          position: data.position ?? number,
          created_at: timestamp(),
          updated_at: timestamp(),
        };
        state.tickets.push(ticket);
        activity(
          projectId,
          ticket.id,
          "ticket.created",
          data.activity || "Ticket created",
        );
        return json(route, 200, ticket);
      }
      function reopen(id) {
        const batch = projectBatches.find((b) => b.id === id);
        const tickets = state.tickets.filter((t) => t.batch_id === id);
        if (
          batch &&
          (!tickets.length || tickets.some((t) => t.status !== "closed"))
        )
          batch.status = "open";
      }
      if (action === "ticket.update") {
        const ticket = projectTickets.find((item) => item.id === data.id);
        if (!ticket) return json(route, 404, { error: "Not found" });
        const previousBatchId = ticket.batch_id;
        const targetBatchId =
          "batch_id" in data ? data.batch_id : ticket.batch_id;
        const targetBatch = projectBatches.find(
          (item) => item.id === targetBatchId,
        );
        if (targetBatchId && !targetBatch)
          return json(route, 404, { error: "Not found" });
        if ("batch_id" in data) ticket.batch_id = data.batch_id || null;
        if ("title" in data) ticket.title = data.title;
        if ("description" in data) ticket.description = data.description;
        if ("acceptance_criteria" in data)
          ticket.acceptance_criteria = data.acceptance_criteria;
        if ("status" in data) ticket.status = data.status;
        if ("type" in data) ticket.type = data.type;
        if ("notes" in data) ticket.notes = data.notes ?? "";
        if ("blocker" in data)
          ticket.blocker = data.blocker ? String(data.blocker) : null;
        if ("priority" in data) ticket.priority = data.priority;
        if ("execution" in data) ticket.execution = data.execution ?? null;
        if ("test_result" in data) ticket.test_result = data.test_result;
        if ("position" in data) ticket.position = data.position;
        reopen(previousBatchId);
        reopen(targetBatchId);
        if (!data.silent) {
          ticket.updated_at = timestamp();
          activity(
            projectId,
            ticket.id,
            "ticket.updated",
            data.activity || "Ticket updated",
          );
        }
        return json(route, 200, ticket);
      }
      if (action === "ticket.delete") {
        const index = projectTickets.findIndex((item) => item.id === data.id);
        if (index < 0) return json(route, 404, { error: "Not found" });
        const ticket = projectTickets[index];
        state.tickets.splice(state.tickets.indexOf(ticket), 1);
        reopen(ticket.batch_id);
        state.activity_records = state.activity_records.filter(
          (item) => item.ticket_id !== ticket.id,
        );
        activity(projectId, null, "ticket.deleted", "Ticket deleted");
        return json(route, 200, { id: ticket.id });
      }
      if (action === "assignment.create" || action === "assignment.delete") {
        const ticket = projectTickets.find(
          (item) => item.id === data.ticket_id,
        );
        if (!ticket) return json(route, 404, { error: "Not found" });
        activity(
          projectId,
          ticket.id,
          action,
          action === "assignment.create"
            ? "Assignment added"
            : "Assignment removed",
        );
        return json(route, 200, { ticket_id: ticket.id });
      }
      return json(route, 400, { error: "Invalid command" });
    }
    return json(route, 404, { error: "Not found" });
  }

  async function handleAuth(route, url, method) {
    if (url.pathname === "/auth/v1/logout" && method === "POST")
      return route.fulfill({ status: 204, body: "" });
    if (url.pathname === "/auth/v1/user" && method === "GET")
      return json(route, 200, user);
    if (url.pathname === "/auth/v1/token" && method === "POST") {
      const grant = url.searchParams.get("grant_type");
      if (grant === "refresh_token") return json(route, 200, makeSession());
      const body = route.request().postDataJSON() || {};
      if (
        typeof body.email !== "string" ||
        !body.email.includes("@") ||
        body.password !== "sample-password"
      )
        return json(route, 400, {
          error: "invalid_grant",
          error_description: "Invalid login credentials",
          msg: "Invalid login credentials",
        });
      return json(route, 200, {
        ...makeSession(),
        user: {
          ...user,
          email: body.email,
          user_metadata: { ...user.user_metadata },
        },
      });
    }
    if (url.pathname === "/auth/v1/recover" && method === "POST") {
      const body = route.request().postDataJSON() || {};
      if (typeof body.email !== "string" || !body.email.includes("@"))
        return json(route, 400, {
          error: "validation_failed",
          msg: "Invalid email",
        });
      return json(route, 200, {});
    }
    if (url.pathname === "/auth/v1/signup" && method === "POST") {
      const body = route.request().postDataJSON() || {};
      if (typeof body.email !== "string" || !body.email.includes("@"))
        return json(route, 400, {
          error: "validation_failed",
          msg: "Invalid email",
        });
      return json(route, 200, {
        user: {
          ...user,
          email: body.email,
          user_metadata: body.data || user.user_metadata,
        },
      });
    }
    return json(route, 404, { error: "Not found" });
  }

  async function routeHandler(route) {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();
    if (url.hostname === "mock.supabase.co")
      return handleAuth(route, url, method);
    if (url.pathname.startsWith("/api/")) return handleApi(route, url, method);
    return route.continue();
  }

  return {
    state,
    routeHandler,
    handleApi,
    handleAuth,
    expire(value = true) {
      forceUnauthorized = value;
    },
  };
}
