import { readFile } from "node:fs/promises";
import { spawn } from "node:child_process";

const credentialsPath = new URL("../docs/batch-004.md", import.meta.url);
const sessionPath = new URL(
  "../.dev.vars.ticketconfig-session",
  import.meta.url,
);
try {
  const [credentials, rawSession] = await Promise.all([
    readFile(credentialsPath, "utf8"),
    readFile(sessionPath, "utf8"),
  ]);
  const getCredential = (name) => {
    const match = credentials.match(
      new RegExp(`^\\s*${name}\\s*=\\s*["']([^"']+)["']`, "im"),
    );
    if (!match || match[1].startsWith("TICKETCONFIG_"))
      throw new Error(`Missing ${name} in the private credential file.`);
    return match[1];
  };
  const session = JSON.parse(rawSession);
  if (!session.access_token || session.expires_at <= Date.now() / 1000)
    throw new Error(
      "Supabase session expired. Run node scripts/sign-in-owner.mjs first.",
    );
  const env = {
    ...process.env,
    TICKETCONFIG_CF_ID: getCredential("CF-Access-Client-Id"),
    TICKETCONFIG_CF_SECRET: getCredential("CF-Access-Client-Secret"),
    TICKETCONFIG_SUPABASE_TOKEN: session.access_token,
  };
  const args = [
    "-c",
    'mcp_servers.ticketconfig.url="https://ticket.sean-962.workers.dev/mcp"',
    "-c",
    'mcp_servers.ticketconfig.bearer_token_env_var="TICKETCONFIG_SUPABASE_TOKEN"',
    "-c",
    'mcp_servers.ticketconfig.env_http_headers={"CF-Access-Client-Id"="TICKETCONFIG_CF_ID", "CF-Access-Client-Secret"="TICKETCONFIG_CF_SECRET"}',
    ...process.argv.slice(2),
  ];
  const child = spawn("codex", args, { env, stdio: "inherit" });
  child.on("error", () => {
    console.error("Could not start Codex. Check that its CLI is installed.");
    process.exitCode = 1;
  });
  child.on("exit", (code, signal) => {
    process.exitCode = code ?? (signal ? 1 : 0);
  });
} catch (error) {
  console.error(
    error instanceof Error ? error.message : "Unable to start Codex.",
  );
  process.exitCode = 1;
}
