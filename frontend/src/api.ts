import type { SupabaseClient } from "@supabase/supabase-js";

export type RuntimeConfig = {
  supabaseUrl: string;
  supabasePublishableKey: string;
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function loadRuntimeConfig(): Promise<RuntimeConfig> {
  const env = import.meta.env as Record<string, string | undefined>;
  if (env.VITE_SUPABASE_URL && env.VITE_SUPABASE_PUBLISHABLE_KEY) {
    return {
      supabaseUrl: env.VITE_SUPABASE_URL,
      supabasePublishableKey: env.VITE_SUPABASE_PUBLISHABLE_KEY,
    };
  }
  const response = await fetch("/api/config", {
    headers: { accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok)
    throw new ApiError(response.status, "Unable to load application config");
  const data = (await response.json()) as Partial<RuntimeConfig>;
  if (!data.supabaseUrl || !data.supabasePublishableKey)
    throw new ApiError(503, "Supabase configuration is missing");
  return {
    supabaseUrl: data.supabaseUrl,
    supabasePublishableKey: data.supabasePublishableKey,
  };
}

export async function accessToken(
  client: SupabaseClient,
): Promise<string | null> {
  const { data } = await client.auth.getSession();
  return data.session?.access_token ?? null;
}

export async function apiRequest<T = unknown>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    token: string | null;
  },
): Promise<T> {
  const headers: Record<string, string> = { accept: "application/json" };
  if (options.token) headers.authorization = `Bearer ${options.token}`;
  if (options.body !== undefined) headers["content-type"] = "application/json";
  const response = await fetch(path, {
    method: options.method ?? "GET",
    headers,
    cache: "no-store",
    ...(options.body !== undefined
      ? { body: JSON.stringify(options.body) }
      : {}),
  });
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  if (!response.ok) {
    const message =
      data &&
      typeof data === "object" &&
      "error" in data &&
      typeof data.error === "string"
        ? data.error
        : "Request failed";
    throw new ApiError(response.status, message);
  }
  return data as T;
}
