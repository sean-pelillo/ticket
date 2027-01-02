import { accessHeaders, sessionPath } from "./mcp-credentials.mjs";
import { rename, writeFile, rm } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { createClient } from "@supabase/supabase-js";

const projectRef = "hgqvpmwlxkxveflavkyb";
if (!process.stdin.isTTY || !process.stdout.isTTY) {
  console.error(
    "Run this command in your own terminal so credentials stay private.",
  );
  process.exit(1);
}
let key;
try {
  const response = await fetch(
    "https://ticket.sean-962.workers.dev/api/config",
    {
      headers: await accessHeaders(),
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    },
  );
  if (!response.ok) throw Error();
  const config = await response.json();
  if (
    config.supabaseUrl !== "https://" + projectRef + ".supabase.co" ||
    !config.supabasePublishableKey
  )
    throw Error();
  key = config.supabasePublishableKey;
} catch {
  console.error(
    "Could not load ticketConfig. Check your connection and the private Cloudflare Access credentials in docs/batch-004.md.",
  );
  process.exit(1);
}
let muted = false;
const output = new Writable({
  write(chunk, encoding, callback) {
    if (!muted) process.stdout.write(chunk, encoding);
    callback();
  },
});
const terminal = createInterface({
  input: process.stdin,
  output,
  terminal: true,
});
try {
  console.log(
    "Welcome to ticketConfig\n\nSign in to connect your coding agent.\n",
  );
  const email = (
    await terminal.question("ticketConfig account email: ")
  ).trim();
  process.stdout.write("ticketConfig account password (hidden): ");
  muted = true;
  const password = await terminal.question("");
  muted = false;
  process.stdout.write("\n");
  const client = createClient(`https://${projectRef}.supabase.co`, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });
  if (error || !data.session)
    throw new Error(
      "Sign-in failed. Check your email, password, and that the user is confirmed.",
    );
  const temporary = new URL(sessionPath.href + "." + process.pid);
  try {
    await writeFile(
      temporary,
      JSON.stringify({
        access_token: data.session.access_token,
        expires_at: data.session.expires_at,
      }),
      { mode: 0o600, flag: "wx" },
    );
    await rename(temporary, sessionPath);
  } finally {
    await rm(temporary, { force: true });
  }
  console.log(
    "✓ Signed in to ticketConfig. Restart your coding agent to connect. Your password was not saved.",
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : "Sign-in failed.");
  process.exitCode = 1;
} finally {
  terminal.close();
}
