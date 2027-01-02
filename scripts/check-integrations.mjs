// Read-only checks. Do not print response bodies, URLs, or credentials.
const strict = process.argv.includes("--strict");
const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, RESEND_API_KEY } = process.env;
let failures = 0;
async function check(name, available, run) {
  if (!available) {
    console.log(
      `${name}: ${strict ? "FAIL (missing credentials)" : "SKIP (missing credentials)"}`,
    );
    if (strict) failures++;
    return;
  }
  try {
    const response = await run();
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    console.log(`${name}: PASS (read-only API request)`);
    return response;
  } catch (error) {
    console.log(
      `${name}: FAIL (${error.message.startsWith("HTTP ") ? error.message : "request failed"})`,
    );
    failures++;
  }
}
await check("Supabase Auth", SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY, () => {
  const url = new URL(SUPABASE_URL);
  if (url.protocol !== "https:" || !url.hostname.endsWith(".supabase.co"))
    throw new Error("Invalid URL");
  return fetch(new URL("/auth/v1/settings", url), {
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY },
    signal: AbortSignal.timeout(10000),
    redirect: "error",
  });
});
const domains = await check("Resend API", RESEND_API_KEY, () =>
  fetch("https://api.resend.com/domains", {
    headers: { Authorization: `Bearer ${RESEND_API_KEY}` },
    signal: AbortSignal.timeout(10000),
    redirect: "error",
  }),
);
if (domains) {
  const payload = await domains.json();
  const verified = payload.data?.some(
    (item) =>
      item.status === "verified" && item.capabilities?.sending !== "disabled",
  );
  console.log(
    verified
      ? "Resend domain: verified domain found. Delivery not tested."
      : payload.has_more
        ? "Resend domain: no verified sender on first page."
        : "Resend domain: no verified sending domain found.",
  );
}
if (failures) process.exitCode = 1;
