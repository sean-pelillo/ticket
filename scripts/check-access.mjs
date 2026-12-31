const target =
  process.env.DEPLOYMENT_URL || "https://ticket.sean-962.workers.dev";
try {
  const url = new URL(target);
  if (url.protocol !== "https:") throw new Error("HTTPS required");
  const response = await fetch(url, {
    redirect: "manual",
    signal: AbortSignal.timeout(10000),
  });
  const location = response.headers.get("location");
  const redirect = location ? new URL(location, url) : null;
  if (
    response.status !== 302 ||
    !redirect ||
    redirect.protocol !== "https:" ||
    !redirect.hostname.endsWith(".cloudflareaccess.com") ||
    !redirect.pathname.startsWith("/cdn-cgi/access/login/")
  )
    throw new Error("Expected a Cloudflare Access login redirect");
  console.log(
    "PASS: unauthenticated request redirected to Cloudflare Access login.",
  );
} catch {
  console.error("FAIL: could not verify Cloudflare Access login redirect.");
  process.exitCode = 1;
}
