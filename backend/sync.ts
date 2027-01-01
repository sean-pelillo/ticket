import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

const fields = z.object({
  title: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .regex(/^[^\r\n]+$/),
  status: z.enum(["todo", "in_progress", "done", "closed"]),
  type: z.string(),
  priority: z.string(),
  blocker: z.string().nullable(),
  notes: z.string(),
  test_result: z.string(),
  acceptance_criteria: z.array(
    z.object({ text: z.string(), done: z.boolean() }).strict(),
  ),
  description: z.string(),
});
type Ticket = z.infer<typeof fields>;
export function markdown(ticket: Ticket) {
  const { title, description, ...meta } = fields.parse(ticket);
  return (
    "# " +
    title +
    "\n\n```json ticketConfig-v1\n" +
    JSON.stringify(meta, null, 2) +
    "\n```\n\n" +
    description +
    "\n"
  );
}
export function parseFile(source: string) {
  const match =
    /^# ([^\n]+)\n\n```json ticketConfig-v1\n([\s\S]+?)\n```\n\n([\s\S]*)\n$/.exec(
      source,
    );
  if (!match) throw Error();
  const meta = JSON.parse(match[2]);
  if ("title" in meta || "description" in meta) throw Error();
  return fields
    .strict()
    .parse({ ...meta, title: match[1], description: match[3] });
}
const bytes = new TextEncoder();
async function fingerprint(value: string) {
  return Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes.encode(value))),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
}
function base64(value: string) {
  let raw = "";
  for (const b of bytes.encode(value)) raw += String.fromCharCode(b);
  return btoa(raw);
}
type Entry = { path: string; sha: string; mode: string; size: number };
export async function sync(
  client: SupabaseClient,
  token: string,
  input: unknown,
) {
  const { projectId, revision } = z
    .object({ projectId: z.uuid(), revision: z.string().optional() })
    .parse(input);
  const { data: p } = await client
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .single();
  if (!p) return { error: "Project unavailable." };
  const { repo, branch, folder } = p;
  if (
    !/^[-\w]+\/[\w.-]+$/.test(repo) ||
    /\/\.{1,2}$/.test(repo) ||
    !/^([\w.-]+\/)+$/.test(folder) ||
    folder
      .split("/")
      .some((part: string) => /^([.]{1,2}|\.git(hub)?)$/i.test(part)) ||
    !branch ||
    branch.includes("..")
  )
    return {
      error:
        "Check the repository, branch and ticket folder. Use a relative folder such as tickets/.",
    };
  const { data: rows, error } = await client
    .from("tickets")
    .select("*")
    .eq("project_id", projectId)
    .order("number")
    .limit(1000);
  if (error || !rows || rows.length > 40)
    return {
      error: "Could not load the full project. Sync supports up to 40 tickets.",
    };
  const versions = Object.fromEntries(rows.map((t) => [t.id, t]));
  async function api(path: string, body?: unknown) {
    const res = await fetch("https://api.github.com" + path, {
      redirect: "manual",
      headers: {
        "User-Agent": "ticketConfig",
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      ...(body ? { method: "POST", body: JSON.stringify(body) } : {}),
    });
    if (!res.ok) throw res.status;
    return res.json();
  }
  const root = "/repos/" + repo;
  const getHead = async () =>
    (await api(root + "/branches/" + encodeURIComponent(branch))).commit.sha;
  const head = await getHead();
  const key = await fingerprint(JSON.stringify([head, p, versions]));
  if (revision && revision !== key)
    return { error: "The branch or project changed. Review a fresh preview." };
  let tree = (await api(root + "/git/commits/" + head)).tree.sha;
  let entries: Entry[] = [];
  for (const segment of folder.split("/")) {
    const listing = await api(root + "/git/trees/" + tree);
    if (listing.truncated)
      return { error: "The GitHub directory listing is incomplete." };
    if (!segment) {
      entries = listing.tree;
      break;
    }
    const dir = listing.tree.find((e: Entry) => e.path === segment);
    if (!dir) break;
    if (dir.mode !== "040000")
      return { error: "The ticket folder is not a directory." };
    tree = dir.sha;
  }
  const remote = new Map(
    entries.filter((e) => /^\d{5,}\.md$/.test(e.path)).map((e) => [e.path, e]),
  );
  const local = new Map(
    rows.map((t) => [String(t.number).padStart(5, "0") + ".md", t]),
  );
  const names = [
    ...new Set([
      ...local.keys(),
      ...remote.keys(),
      ...Object.keys(p.github_base),
    ]),
  ].sort((a, b) => parseInt(a) - parseInt(b));
  const base: Record<string, string> = {};
  const incoming = [],
    outgoing = [],
    conflicts: string[] = [];
  let next = p.next_ticket_number,
    total = 0;
  if (remote.size > 40)
    return {
      error: "This version supports up to 40 remote ticket files per folder.",
    };
  for (const name of names) {
    const row = local.get(name),
      file = remote.get(name),
      before = p.github_base[name];
    const number = parseInt(name);
    if (
      (before && (!row || !file)) ||
      (file && (file.mode !== "100644" || file.size > 100000)) ||
      String(number).padStart(5, "0") + ".md" !== name
    ) {
      conflicts.push(name);
      continue;
    }
    let source = "",
      ticket: Ticket | undefined,
      content = "";
    if (file) {
      const blob = await api(root + "/git/blobs/" + file.sha);
      try {
        source = new TextDecoder("utf-8", { fatal: true }).decode(
          Uint8Array.from(atob(blob.content), (c) => c.charCodeAt(0)),
        );
        ticket = parseFile(source);
      } catch {
        conflicts.push(name);
        continue;
      }
    }
    if (row) {
      try {
        content = markdown(row as Ticket);
      } catch {
        conflicts.push(name);
        continue;
      }
    }
    const here = await fingerprint(content),
      there = await fingerprint(ticket ? markdown(ticket) : source);
    if (ticket && markdown(ticket) === content) {
      base[name] = there;
      continue;
    }
    if (ticket && (!row ? number === next : before === here)) {
      if (!row) next++;
      incoming.push({ ...ticket, number, ...(row ? { id: row.id } : {}) });
      base[name] = await fingerprint(markdown(ticket));
    } else if (row && (!file || before === there)) {
      const size = bytes.encode(content).length;
      total += size;
      if (size > 100000 || total > 2000000 || names.length > 40)
        return {
          error:
            "Sync supports 40 tickets, 100 KB per file and 2 MB per commit.",
        };
      outgoing.push({ path: folder + name, contents: base64(content) });
      base[name] = here;
    } else conflicts.push(name);
  }
  const preview = {
    revision: key,
    repo,
    branch,
    folder,
    conflicts,
    pull: incoming.map((t) => String(t.number).padStart(5, "0") + ".md"),
    push: outgoing.map((f) => f.path.slice(folder.length)),
  };
  if (!revision || conflicts.length) return preview;
  if (outgoing.length) {
    const result = await api("/graphql", {
      query:
        "mutation Sync($input:CreateCommitOnBranchInput!){createCommitOnBranch(input:$input){commit{oid}}}",
      variables: {
        input: {
          branch: { repositoryNameWithOwner: repo, branchName: branch },
          expectedHeadOid: head,
          message: { headline: "Sync ticketConfig tickets" },
          fileChanges: { additions: outgoing },
        },
      },
    });
    if (!result.data?.createCommitOnBranch?.commit?.oid)
      return {
        error:
          "GitHub did not confirm the commit. Check Contents write access and branch rules, then preview again.",
      };
  } else if ((await getHead()) !== head)
    return { error: "Branch changed. Preview again." };
  const saved = await client.rpc("apply_ticket_sync", {
    p_project: p,
    p_versions: versions,
    p_changes: incoming,
    p_base: base,
  });
  if (saved.error)
    return {
      error:
        (outgoing.length ? "GitHub commit saved. " : "") +
        "Local sync stopped. Check for concurrent edits, then preview again.",
    };
  return { ...preview, done: true };
}
