/* global Response */
import OAuthProvider, { OAuthError } from "@cloudflare/workers-oauth-provider";
import { userClient } from "../shared/core.ts";
import { handleMcp } from "../backend/mcp.ts";
import { allowed } from "./policy.mjs";
import { consent } from "./consent.mjs";
const origin = "https://ticket-mcp.sean-962.workers.dev";
const app = "https://ticket.sean-962.workers.dev";
const json = (data, status = 200) =>
  Response.json(data, { status, headers: { "cache-control": "no-store" } });
async function config(env) {
  const response = await env.APP.fetch(app + "/api/config");
  if (!response.ok) throw Error();
  return response.json();
}
async function refresh(env, token) {
  const c = await config(env);
  const result = await fetch(
    c.supabaseUrl + "/auth/v1/token?grant_type=refresh_token",
    {
      method: "POST",
      headers: {
        apikey: c.supabasePublishableKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({ refresh_token: token }),
      redirect: "manual",
    },
  );
  if (!result.ok)
    throw new OAuthError("invalid_grant", {
      description: "Reconnect your ticketConfig account.",
    });
  return result.json();
}
async function authorize(req, env) {
  const oauth = env.OAUTH_PROVIDER;
  if (req.method === "GET") {
    const request = await oauth.parseAuthRequest(req);
    const details = await oauth.describeConsent(request);
    return consent(
      details,
      await oauth.beginConsent(request),
      await config(env),
    );
  }
  if (req.method !== "POST" || req.headers.get("origin") !== origin)
    return json({ error: "Invalid origin" }, 403);
  const form = await req.formData(),
    handle = form.get("handle");
  if (form.get("decision") !== "approve") {
    const denied = await oauth.denyConsent(req, handle);
    return new Response(null, { status: 303, headers: denied.headers });
  }
  const project = form.get("project");
  if (typeof project !== "string" || !/^[a-f0-9-]{36}$/i.test(project))
    return json({ error: "Select a project" }, 400);
  const write = form.has("write"),
    remove = write && form.has("remove");
  const scope = [
    "tickets:read",
    ...(write ? ["tickets:write"] : []),
    ...(remove ? ["tickets:delete"] : []),
  ];
  let stage = "confirming consent";
  try {
    const approved = await oauth.approveConsent(req, handle, { scope });
    stage = "checking the account";
    const session = await refresh(env, form.get("session"));
    stage = "loading the project";
    const result = await env.APP.fetch(app + "/api/projects/" + project, {
      headers: { authorization: "Bearer " + session.access_token },
    });
    if (!result.ok)
      return json(
        { error: "Project unavailable. Reconnect and choose another project." },
        403,
      );
    stage = "reading the client";
    const details = await oauth.describeConsent(approved.request);
    stage = "saving the grant";
    const { redirectTo } = await oauth.completeAuthorization({
      request: approved.request,
      userId: session.user.id,
      metadata: {
        client: details.clientName,
        project,
        name: (await result.json()).name,
      },
      scope,
      props: {
        project,
        refresh: session.refresh_token,
        access: session.access_token,
        expires: session.expires_at,
      },
    });
    approved.headers.set("location", redirectTo);
    return new Response(null, { status: 303, headers: approved.headers });
  } catch {
    return new Response(
      "Connection failed while " + stage + ". Restart authorization.",
      { status: 400 },
    );
  }
}
async function manage(request, env) {
  const c = await config(env);
  const res = await fetch(c.supabaseUrl + "/auth/v1/user", {
    headers: {
      apikey: c.supabasePublishableKey,
      authorization: request.headers.get("authorization") || "",
    },
    redirect: "manual",
  });
  if (!res.ok) return json({ error: "Sign in again" }, 401);
  const { id } = await res.json();
  const oauth = env.OAUTH_PROVIDER;
  if (request.method === "GET") {
    const grants = await oauth.listUserGrants(id);
    return json(
      grants.items.map(({ id, metadata, scope, expiresAt }) => ({
        id,
        metadata,
        scope,
        expiresAt,
      })),
    );
  }
  if (request.method === "POST") {
    const { grant } = await request.json();
    if (typeof grant !== "string" || !grant || grant.length > 200)
      return json({ error: "Invalid grant" }, 400);
    await oauth.revokeGrant(grant, id);
    return json({ revoked: true });
  }
  return json({}, 405);
}
const provider = new OAuthProvider({
  apiRoute: "/mcp",
  authorizeEndpoint: "/authorize",
  tokenEndpoint: "/token",
  clientRegistrationEndpoint: "/register",
  resourceMetadata: {
    resource: origin + "/mcp",
    authorization_servers: [origin],
  },
  requiredScopes: ["tickets:read"],
  scopesSupported: [
    "tickets:read",
    "tickets:write",
    "tickets:delete",
    "offline_access",
  ],
  accessTokenTTL: 1800,
  refreshTokenTTL: 2592000,
  async tokenExchangeCallback({ grantType, props, env, userId }) {
    let { project, access, expires } = props;
    let next = props.refresh;
    if (grantType === "refresh_token" || expires < Date.now() / 1000 + 120) {
      const session = await refresh(env, next);
      if (session.user.id !== userId) throw new OAuthError("invalid_grant");
      access = session.access_token;
      expires = session.expires_at;
      next = session.refresh_token;
    }
    return {
      accessTokenTTL: Math.min(
        1800,
        expires - Math.floor(Date.now() / 1000) - 30,
      ),
      accessTokenProps: { access, project },
      newProps: { project, refresh: next },
    };
  },
  defaultHandler: {
    async fetch(req, env) {
      const path = new URL(req.url).pathname;
      if (path === "/authorize") return authorize(req, env);
      if (path === "/grants") return manage(req, env);
      return json({ error: "Not found" }, 404);
    },
  },
  apiHandler: {
    async fetch(req, env, ctx) {
      const { access, project } = ctx.props;
      const scope = ctx.auth.scope;
      if (!scope.includes("tickets:read"))
        return json({ error: "Read permission required" }, 403);
      const grant = {
        project,
        write: scope.includes("tickets:write"),
        remove: scope.includes("tickets:delete"),
      };
      return handleMcp(
        req,
        async (path, method, body) => {
          if (!allowed(grant, path, method, body))
            return json(
              { error: "Outside approved project or permissions" },
              403,
            );
          const list = path === "/api/projects";
          const response = await env.APP.fetch(
            app + path + (list ? "/" + project : ""),
            {
              method,
              headers: {
                authorization: "Bearer " + access,
                "content-type": "application/json",
              },
              body: body ? JSON.stringify(body) : undefined,
            },
          );
          if (!list || !response.ok) return response;
          const { id, name, repo, branch, folder } = await response.json();
          return json([{ id, name, repo, branch, folder }]);
        },
        async (agent) => {
          const c = await config(env);
          const db = userClient(
            c.supabaseUrl,
            c.supabasePublishableKey,
            access,
          );
          const { error } = await db.from("agent_connections").upsert({
            owner_id: ctx.auth.userId,
            agent_id: agent,
            last_seen: new Date().toISOString(),
          });
          if (error) throw error;
        },
        grant,
      );
    },
  },
});
export default {
  async fetch(request, env, ctx) {
    if (new URL(request.url).origin !== origin) return json({}, 404);
    const key = request.headers.get("CF-Connecting-IP") || "unknown";
    if (!(await env.LIMIT.limit({ key })).success)
      return json({ error: "Try again in a minute" }, 429);
    try {
      return await provider.fetch(request, env, ctx);
    } catch {
      return new Response(
        "Unable to authorize this request. Restart the connection from your coding agent.",
        { status: 400, headers: { "cache-control": "no-store" } },
      );
    }
  },
};
