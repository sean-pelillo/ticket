import { sync } from "./sync";
import type { SupabaseClient } from "@supabase/supabase-js";
export interface GitHubEnv {
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  GITHUB_APP_SLUG?: string;
}
const encode = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
const utf = new TextEncoder();
const digest = (s: string) => crypto.subtle.digest("SHA-256", utf.encode(s));
const random = () => encode(crypto.getRandomValues(new Uint8Array(32)));
type Session = {
  user: string;
  expires: number;
  state?: string;
  verifier?: string;
  token?: string;
};

export async function github(
  request: Request,
  env: GitHubEnv,
  user?: string,
  client?: SupabaseClient,
) {
  const {
    GITHUB_CLIENT_ID: id,
    GITHUB_CLIENT_SECRET: secret,
    GITHUB_APP_SLUG: slug,
  } = env;
  const url = new URL(request.url);
  const action = url.pathname.slice("/api/github/".length);
  const callback = url.origin + "/api/github/callback";
  const headers = new Headers({
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
  });
  const respond = (body: unknown, status = 200) =>
    Response.json(body, { status, headers });
  const redirect = (result: string) =>
    new Response(null, {
      status: 303,
      headers: new Headers([...headers, ["Location", "/#github-" + result]]),
    });
  if (!id || !secret || !slug)
    return respond({ error: "GitHub App is not configured." }, 503);
  const key = await crypto.subtle.importKey(
    "raw",
    await digest("ticketconfig:github:" + secret),
    "AES-GCM",
    false,
    ["encrypt", "decrypt"],
  );
  async function write(name: string, data: Session, seconds: number) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv, additionalData: utf.encode(name) },
      key,
      utf.encode(JSON.stringify(data)),
    );
    headers.append(
      "Set-Cookie",
      `__Host-${name}=${encode(new Uint8Array([...iv, ...new Uint8Array(encrypted)]))}; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=${seconds}`,
    );
  }
  async function read(name: string) {
    try {
      const value = request.headers
        .get("cookie")
        ?.split(/; */)
        .find((x) => x.startsWith("__Host-" + name + "="))
        ?.split("=")[1];
      if (!value) return;
      const bytes = Uint8Array.from(
        atob(value.replaceAll("-", "+").replaceAll("_", "/")),
        (c) => c.charCodeAt(0),
      );
      const data = JSON.parse(
        new TextDecoder().decode(
          await crypto.subtle.decrypt(
            {
              name: "AES-GCM",
              iv: bytes.slice(0, 12),
              additionalData: utf.encode(name),
            },
            key,
            bytes.slice(12),
          ),
        ),
      ) as Session;
      if (data.expires > Date.now()) return data;
    } catch {
      return;
    }
  }
  try {
    if (action === "callback" && request.method === "GET") {
      const flow = await read("ghflow");
      const code = url.searchParams.get("code");
      if (
        !flow?.verifier ||
        flow.state !== url.searchParams.get("state") ||
        !code
      )
        return redirect("cancelled");
      const response = await fetch(
        "https://github.com/login/oauth/access_token",
        {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new URLSearchParams({
            client_id: id,
            client_secret: secret,
            redirect_uri: callback,
            code,
            code_verifier: flow.verifier,
          }),
        },
      );
      const grant = (await response.json()) as {
        access_token?: string;
        expires_in?: number;
      };
      if (!response.ok || !grant.access_token) return redirect("failed");
      const seconds = Math.min(28800, grant.expires_in || 28800);
      await write(
        "ghsession",
        {
          user: flow.user,
          token: grant.access_token,
          expires: Date.now() + seconds * 1000,
        },
        seconds,
      );
      return redirect("connected");
    }
    if (!user || request.method !== "POST")
      return respond({ error: "Invalid request" }, 400);
    if (action === "start") {
      const state = random(),
        verifier = random();
      await write(
        "ghflow",
        { user, state, verifier, expires: Date.now() + 600000 },
        600,
      );
      const params = new URLSearchParams({
        client_id: id,
        redirect_uri: callback,
        state,
        code_challenge: encode(new Uint8Array(await digest(verifier))),
        code_challenge_method: "S256",
      });
      return respond({
        url: "https://github.com/login/oauth/authorize?" + params,
      });
    }
    const session = await read("ghsession");
    if (!session?.token || session.user !== user)
      return respond({ authorized: false });
    if (action === "sync" && client)
      return respond(await sync(client, session.token, await request.json()));
    async function list(path: string, field?: string) {
      const results = [];
      for (let page = 1; page <= 100; page++) {
        const response = await fetch(
          "https://api.github.com" + path + "?per_page=100&page=" + page,
          {
            headers: {
              Authorization: "Bearer " + session?.token,
              "User-Agent": "ticketConfig",
              Accept: "application/vnd.github+json",
            },
            redirect: "manual",
          },
        );
        if (!response.ok) throw response.status;
        const data = await response.json();
        results.push(...(field ? data[field] : data));
        if (!response.headers.get("link")?.includes('rel="next"'))
          return results;
      }
      throw 429;
    }
    if (action === "repositories") {
      const repos = [];
      for (const installation of await list(
        "/user/installations",
        "installations",
      )) {
        if (installation.suspended_at) continue;
        for (const repo of await list(
          "/user/installations/" + installation.id + "/repositories",
          "repositories",
        ))
          repos.push({ name: repo.full_name, branch: repo.default_branch });
      }
      return respond({
        authorized: true,
        repos,
        install:
          "https://github.com/apps/" +
          encodeURIComponent(slug) +
          "/installations/new",
      });
    }
    if (action === "branches") {
      const { repo } = (await request.json()) as { repo: string };
      if (
        typeof repo !== "string" ||
        !/^[-\w]+\/[\w.-]+$/.test(repo) ||
        /\/\.{1,2}$/.test(repo)
      )
        return respond({ error: "Invalid repository" }, 400);
      return respond({
        authorized: true,
        branches: (await list("/repos/" + repo + "/branches")).map(
          (b) => b.name,
        ),
      });
    }
    return respond({ error: "Unknown action" }, 404);
  } catch (error) {
    if (action === "callback") return redirect("failed");
    if (error === 401) return respond({ authorized: false });
    return respond(
      {
        error: `GitHub could not load this selection${typeof error === "number" ? " (HTTP " + error + ")" : ""}. Check installation access and retry.`,
      },
      502,
    );
  }
}
