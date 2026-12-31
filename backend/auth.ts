import { createClient } from "@supabase/supabase-js";

/** Verify a bearer token remotely, never trusting an unverified session payload. */
export async function verifyUser(
  url: string,
  publishableKey: string,
  authorization: string | null,
) {
  const match = /^Bearer\s+(\S+)$/i.exec(authorization ?? "");
  if (!match) return null;
  const client = createClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  const { data, error } = await client.auth.getUser(match[1]);
  if (error || !data.user) return null;
  return data.user;
}
