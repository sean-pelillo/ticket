import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const commands = [
  "batch.create",
  "batch.update",
  "batch.complete",
  "batch.delete",
  "ticket.create",
  "ticket.update",
  "ticket.delete",
  "assignment.create",
  "assignment.delete",
] as const;
export type Command = (typeof commands)[number];

/** The caller's access token is forwarded so Postgres enforces their ownership. */
export function userClient(
  url: string,
  key: string,
  token: string,
): SupabaseClient {
  return createClient(url, key, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export async function runCommand(
  client: SupabaseClient,
  projectId: string,
  action: Command,
  data: Record<string, unknown>,
) {
  if (action === "batch.delete") {
    if (typeof data.id !== "string") throw new Error("Invalid batch ID");
    return client.rpc("ticket_delete_batch", {
      p_project_id: projectId,
      p_batch_id: data.id,
    });
  }
  return client.rpc("ticket_command", {
    p_project_id: projectId,
    p_action: action,
    p_data: data,
  });
}
