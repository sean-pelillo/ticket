import { readFile } from "node:fs/promises";

const credentialsPath = new URL("../docs/batch-004.md", import.meta.url);
export const sessionPath = new URL(
  "../.dev.vars.ticketconfig-session",
  import.meta.url,
);
export async function accessHeaders() {
  const credentials = await readFile(credentialsPath, "utf8");
  const getCredential = (name) => {
    const match = credentials.match(
      new RegExp(`^\\s*${name}\\s*=\\s*["']([^"']+)["']`, "im"),
    );
    if (!match || match[1].startsWith("TICKETCONFIG_"))
      throw new Error(`Missing ${name} in the private credential file.`);
    return match[1];
  };
  return {
    "CF-Access-Client-Id": getCredential("CF-Access-Client-Id"),
    "CF-Access-Client-Secret": getCredential("CF-Access-Client-Secret"),
  };
}
export async function credentialsForAgent() {
  const rawSession = await readFile(sessionPath, "utf8").catch(() => {
    throw new Error("Run node scripts/sign-in-owner.mjs to sign in first.");
  });
  const session = JSON.parse(rawSession);
  if (
    !session.access_token ||
    !Number.isFinite(session.expires_at) ||
    session.expires_at <= Date.now() / 1000
  )
    throw new Error(
      "Supabase session expired. Run node scripts/sign-in-owner.mjs first.",
    );
  return {
    ...(await accessHeaders()),
    Authorization: "Bearer " + session.access_token,
  };
}
