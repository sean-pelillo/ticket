// The Worker uses stateless JSON responses, so each stdio request maps to one POST.
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { credentialsForAgent } from "./mcp-credentials.mjs";

const transport = new StdioServerTransport();
transport.onmessage = async (message) => {
  if (!("method" in message) || !("id" in message)) return;
  let error =
    "Sign in with node scripts/sign-in-owner.mjs and check your private Access credentials.";
  try {
    const headers = await credentialsForAgent();
    error =
      "Cannot reach ticketConfig. Check Cloudflare Access and sign in again.";
    const response = await fetch("https://ticket.sean-962.workers.dev/mcp", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(30000),
      headers: {
        ...headers,
        accept: "application/json, text/event-stream",
        "content-type": "application/json",
      },
      body: JSON.stringify(message),
    });
    if (!response.ok) throw Error();
    const result = await response.json();
    if (result.jsonrpc !== "2.0" || result.id !== message.id) throw Error();
    await transport.send(result);
  } catch {
    await transport.send({
      jsonrpc: "2.0",
      id: message.id,
      error: { code: -32000, message: error },
    });
  }
};
await transport.start();
