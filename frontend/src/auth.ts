import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Create once in the browser using the project's public URL and publishable key. */
export function createBrowserAuth(
  url: string,
  publishableKey: string,
): SupabaseClient {
  if (!url || !publishableKey)
    throw new Error("Supabase configuration is required");
  return createClient(url, publishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

export async function signIn(
  client: SupabaseClient,
  email: string,
  password: string,
) {
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

export async function signOut(client: SupabaseClient) {
  const { error } = await client.auth.signOut();
  if (error) throw error;
}

export async function signInWithGoogle(client: SupabaseClient) {
  const { error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: {
      ...(typeof window !== "undefined"
        ? { redirectTo: window.location.origin }
        : {}),
    },
  });
  if (error) throw error;
}

export async function requestPasswordReset(
  client: SupabaseClient,
  email: string,
) {
  const { error } = await client.auth.resetPasswordForEmail(email, {
    ...(typeof window !== "undefined"
      ? { redirectTo: window.location.origin }
      : {}),
  });
  if (error) throw error;
}

export async function updatePassword(client: SupabaseClient, password: string) {
  const { error } = await client.auth.updateUser({ password });
  if (error) throw error;
}

export async function signUp(
  client: SupabaseClient,
  email: string,
  password: string,
  metadata?: { first_name?: string; last_name?: string; full_name?: string },
) {
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: {
      data: metadata,
      ...(typeof window !== "undefined"
        ? { emailRedirectTo: window.location.origin }
        : {}),
    },
  });
  if (error) throw error;
  return data;
}

/** The subscription should be unsubscribed when the UI unmounts. */
export function onAuthStateChange(
  client: SupabaseClient,
  callback: Parameters<SupabaseClient["auth"]["onAuthStateChange"]>[0],
) {
  return client.auth.onAuthStateChange(callback).data.subscription;
}
