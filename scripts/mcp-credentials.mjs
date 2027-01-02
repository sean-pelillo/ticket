import { readFile } from "node:fs/promises";

const credentialsPath = new URL("../docs/batch-004.md", import.meta.url);
const sessionPath = new URL(
  "../.dev.vars.ticketconfig-session",
  import.meta.url,
);
export async function credentialsForAgent() {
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
  return {
    "CF-Access-Client-Id": getCredential("CF-Access-Client-Id"),
    "CF-Access-Client-Secret": getCredential("CF-Access-Client-Secret"),
    Authorization: "Bearer " + session.access_token,
  };
}
