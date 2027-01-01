import { execFileSync } from "node:child_process";
import { chmod, writeFile } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { createClient } from "@supabase/supabase-js";

const projectRef = "hgqvpmwlxkxveflavkyb";
const sessionPath = new URL(
  "../.dev.vars.ticketconfig-session",
  import.meta.url,
);
if (!process.stdin.isTTY || !process.stdout.isTTY) {
  console.error(
    "Run this command in your own terminal so credentials stay private.",
  );
  process.exit(1);
}
let key;
try {
  const raw = execFileSync(
    "supabase",
    ["projects", "api-keys", "--project-ref", projectRef, "-o", "json"],
    { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
  );
  key = JSON.parse(raw).find((entry) => entry.type === "publishable")?.api_key;
  if (!key) throw new Error("missing key");
} catch {
  console.error(
    "Could not load the publishable key. Sign in to the Supabase CLI and try again.",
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
  const email = (await terminal.question("Supabase user email: ")).trim();
  process.stdout.write("Supabase user password (hidden): ");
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
  await writeFile(
    sessionPath,
    JSON.stringify({
      access_token: data.session.access_token,
      expires_at: data.session.expires_at,
    }),
    { mode: 0o600 },
  );
  await chmod(sessionPath, 0o600);
  console.log(
    "Signed in. The short-lived session is saved locally with restricted permissions; the password was not saved.",
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : "Sign-in failed.");
  process.exitCode = 1;
} finally {
  terminal.close();
}
