/* global document, crypto, Response */
const escape = (value) =>
  String(value).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");

// Embedded only in the nonce-protected consent document. The upstream session
// stays in memory and is separate from the user's normal workspace session.
function signIn() {
  const el = (id) => document.getElementById(id);
  const form = el("signin");
  form.onsubmit = async (event) => {
    event.preventDefault();
    const button = el("login");
    button.disabled = true;
    button.textContent = "Signing in…";
    const base = form.dataset.base;
    const headers = {
      apikey: form.dataset.key,
      "Content-Type": "application/json",
    };
    try {
      const result = await fetch(base + "/auth/v1/token?grant_type=password", {
        method: "POST",
        headers,
        body: JSON.stringify({
          email: el("email").value.trim(),
          password: el("password").value,
        }),
      });
      if (!result.ok) throw Error();
      const session = await result.json();
      const projects = await fetch(
        base + "/rest/v1/projects?select=id,name&order=name",
        {
          headers: {
            ...headers,
            Authorization: "Bearer " + session.access_token,
          },
        },
      );
      if (!projects.ok) throw Error();
      const rows = await projects.json();
      if (!rows.length) {
        el("error").textContent =
          "Create a project in ticketConfig first, then reconnect.";
        return;
      }
      for (const row of rows) {
        const option = document.createElement("option");
        option.value = row.id;
        option.textContent = row.name;
        el("project").append(option);
      }
      el("session").value = session.refresh_token;
      el("account").textContent = session.user.email;
      el("error").textContent = "";
      form.hidden = true;
      el("permissions").hidden = false;
      el("project").focus();
    } catch {
      el("error").textContent =
        "Sign-in failed. Check your ticketConfig email and password or try again.";
    } finally {
      el("password").value = "";
      button.disabled = false;
      button.textContent = "Sign in";
    }
  };
  el("write").onchange = () => {
    el("remove").disabled = !el("write").checked;
    el("remove").checked = false;
  };
}
export function consent(details, transaction, config) {
  const nonce = crypto.randomUUID();
  const { headers, handle } = transaction;
  headers.set("Content-Type", "text/html; charset=utf-8");
  headers.set("Referrer-Policy", "no-referrer");
  headers.set(
    "Content-Security-Policy",
    `default-src 'none'; base-uri 'none'; frame-ancestors 'none'; connect-src ${config.supabaseUrl}; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'`,
  );
  return new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Connect an agent · ticketConfig</title>
<style nonce="${nonce}">body{margin:0;color:#172b4d;font:16px/1.5 system-ui}header{background:#0052cc;color:white;padding:16px 5%;font:italic 21px Georgia}main{max-width:460px;margin:5vh auto;padding:0 20px;overflow-wrap:anywhere}h1{font-size:26px}label{display:block;margin:14px 0}input:not([type=checkbox]),select,button{box-sizing:border-box;width:100%;font:inherit;padding:10px;border:1px solid #8590a2;border-radius:5px}button{cursor:pointer;border:none;background:#0052cc;color:white;margin:6px 0}button:disabled{opacity:.65}button[value=deny]{background:#edf2fa;color:#172b4d}#error{color:#ae2a19}aside{padding:12px;background:#edf4ff}</style>
<header><b>ticket</b>Config</header><main><h1>Connect ${escape(details.clientName)}?</h1>
<aside>This client reports its own name. Only continue if you started this connection. Access will go to <b>${escape(details.redirectHost)}</b>.${details.redirectIsLoopback ? " This is an app on your computer." : ""}</aside>
<form id="signin" data-base="${escape(config.supabaseUrl)}" data-key="${escape(config.supabasePublishableKey)}" method="post">
<label>ticketConfig account email<input id="email" type="email" autocomplete="username" required></label>
<label>ticketConfig account password<input id="password" type="password" autocomplete="current-password" required></label>
<button id="login">Sign in</button></form><p role="alert" id="error"></p>
<form method="post" action="/authorize"><input type="hidden" name="handle" value="${escape(handle)}">
<section id="permissions" hidden><p>Signed in as <strong id="account"></strong></p>
<input type="hidden" name="session" id="session"><label>Allow access to one project<select name="project" id="project" required><option value="">Choose a project</option></select></label>
<p>The agent can read tickets, batches, assignments and activity in this project.</p>
<label><input id="write" type="checkbox" name="write" checked> Create and update work</label>
<label><input id="remove" type="checkbox" name="remove"> Allow deletions</label>
<p>Access can renew for up to 30 days. Revoke it in Settings.</p>
<button name="decision" value="approve">Allow access</button></section>
<button name="decision" value="deny" formnovalidate>Cancel</button></form></main><script nonce="${nonce}">(${signIn.toString()})()</script></html>`,
    { headers },
  );
}
