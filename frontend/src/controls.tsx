import type { Ticket } from "./types";
import { useState, useRef, useEffect } from "react";
import { useApp } from "./context";
export function BatchOptions() {
  const { s, batches, unbatched, label, selectBatch } = useApp();
  const options = [
    ["all", "All Tickets", s.tickets.length],
    ["unbatched", "Unbatched", unbatched.length],
    ...batches.map((b) => [
      b.id,
      label(b),
      s.tickets.filter((t) => t.batchId === b.id).length,
      b.description,
    ]),
  ].filter(([, name, , desc]) =>
    (name + " " + (desc || ""))
      .toLowerCase()
      .includes(s.batchSearchQuery.trim().toLowerCase()),
  );
  return options.length ? (
    options.map(([id, name, count]) => (
      <button
        type="button"
        key={id}
        className={
          "batch-option-btn " + (id === s.selectedBatchId ? "active" : "")
        }
        data-batch-option={id}
        role="option"
        aria-selected={id === s.selectedBatchId}
        onClick={() => selectBatch(id)}
      >
        <span>{name}</span>
        <span className="batch-option-meta">
          {count} {count === 1 ? "ticket" : "tickets"}
        </span>
      </button>
    ))
  ) : (
    <div>No matching batches</div>
  );
}
export function Rows({ items }: { items: Ticket[] }) {
  const { s, batches, detail, label, statusClass, assign, patch } = useApp();
  return items.map((t) => {
    const batch = batches.find((b) => b.id === t.batchId),
      menu = "move" + t.id,
      shown = s.menu === menu;
    return (
      <div
        key={t.id}
        className={"backlog-ticket-row " + (shown ? "menu-open" : "")}
        data-backlog-row={t.id}
      >
        <div
          className="backlog-ticket-left"
          role="button"
          tabIndex={0}
          data-open-ticket={t.id}
          onClick={() => detail(t.id)}
          onKeyDown={(e) => {
            if (["Enter", " "].includes(e.key)) {
              e.preventDefault();
              detail(t.id);
            }
          }}
        >
          <span className="ticket-id">{t.id}</span>
          <span style={{ color: "var(--text-subtle)", fontSize: 12 }}>|</span>
          <span className="backlog-ticket-title">{t.title}</span>
          {t.blocker && (
            <span className="blocker-pill" title={t.blocker}>
              Blocked
            </span>
          )}
        </div>
        <div className="backlog-ticket-controls">
          <span className={"status-badge " + statusClass(t.status)}>
            {t.status}
          </span>
          <div className="backlog-batch-dropdown">
            <button
              className="backlog-batch-trigger"
              aria-label={"Move " + t.title + " to batch"}
              aria-expanded={shown}
              onClick={() => patch({ menu: shown ? "" : menu })}
            >
              <span className="backlog-batch-trigger-label">
                {batch ? label(batch) : "Unbatched"}
              </span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            {shown && (
              <div className="backlog-batch-menu open">
                {[{ id: "", name: "Unbatched" }, ...batches].map((b) => (
                  <button
                    key={b.id}
                    className={
                      "backlog-batch-option " +
                      ((t.batchId || "") === b.id ? "active" : "")
                    }
                    data-batch-choice={b.id}
                    onClick={() => assign(t, b.id)}
                  >
                    {label(b)}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  });
}
export function Batches() {
  const { s, batches, label, lock, update, batchForm, remove, selectBatch } =
    useApp();
  if (!batches.length)
    return (
      <button className="btn btn-secondary" onClick={() => batchForm()}>
        Create a batch
      </button>
    );
  return batches.map((b) => {
    const items = s.tickets.filter((t) => t.batchId === b.id),
      closed = items.filter((t) => t.status === "Closed").length,
      expanded = !!s.expandedBatchIds[b.id],
      blocking = lock(b).blockingBatch;
    return (
      <article
        className={
          "batch-card " +
          (items.some((t) => s.menu === "move" + t.id) ? "menu-open" : "")
        }
        key={b.id}
        data-batch-id={b.id}
      >
        <div className="batch-card-main">
          <div className="batch-card-info">
            <div className="batch-card-title-row">
              <h2 className="batch-card-title">{label(b)}</h2>
              {blocking && (
                <span
                  className="batch-locked-icon"
                  title={"Complete " + label(blocking) + " first"}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <rect width="18" height="11" x="3" y="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
              )}
            </div>
            {b.description && (
              <p className="batch-card-desc">{b.description}</p>
            )}
          </div>
          <div className="batch-card-right">
            <div className="batch-progress-row">
              <div className="batch-progress-track">
                <div
                  className="batch-progress-fill"
                  style={{ width: (100 * closed) / (items.length || 1) + "%" }}
                />
              </div>
              <span className="batch-progress-text">
                {closed} / {items.length} closed
              </span>
            </div>
            <div className="batch-card-actions">
              <button
                className="btn btn-subtle btn-sm"
                data-toggle-batch={b.id}
                aria-expanded={expanded}
                style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
                onClick={() =>
                  update((d) => {
                    d.expandedBatchIds[b.id] = !expanded;
                  })
                }
              >
                Tickets
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  style={{ transform: expanded ? "rotate(180deg)" : "" }}
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              <button
                className="icon-action-btn icon-edit-btn"
                aria-label="Edit batch"
                onClick={() => batchForm(b)}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                  <path d="m15 5 4 4" />
                </svg>
              </button>
              <button
                className="icon-action-btn icon-delete-btn"
                aria-label="Delete batch"
                onClick={() => remove("batch", b.id)}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6m4-6v6" />
                </svg>
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => selectBatch(b.id)}
              >
                Open in Dashboard
              </button>
            </div>
          </div>
        </div>
        {expanded && (
          <div className="batch-card-tickets">
            {items.length ? (
              <Rows items={items} />
            ) : (
              "No tickets assigned to this batch yet."
            )}
          </div>
        )}
      </article>
    );
  });
}
export function Criteria() {
  const { s, patch } = useApp();
  return (
    <>
      {s.criteria.map((a, i) => (
        <div key={i} className="ac-item">
          <span>{a.text}</span>
          <button
            type="button"
            aria-label="Remove item"
            className="btn btn-subtle btn-sm"
            onClick={() =>
              patch({ criteria: s.criteria.filter((_, j) => j !== i) })
            }
          >
            ✕
          </button>
        </div>
      ))}
      {s.editing && s.error && (
        <span role="alert">Enter a title and description.</span>
      )}
    </>
  );
}
export function Checks() {
  const { t, editTicket } = useApp();
  if (!t) return null;
  return t.acceptanceCriteria.length
    ? t.acceptanceCriteria.map((a, i) => (
        <label
          key={i}
          className={"ac-check-label " + (a.done ? "checked" : "")}
        >
          <input
            type="checkbox"
            checked={a.done}
            onChange={() =>
              editTicket(
                t,
                {
                  acceptanceCriteria: t.acceptanceCriteria.map((item, j) =>
                    i === j ? { ...item, done: !item.done } : item,
                  ),
                },
                (a.done ? "Reopened: " : "Completed: ") + a.text,
              )
            }
          />
          <span>{a.text}</span>
        </label>
      ))
    : "No acceptance criteria yet.";
}
export function Agents() {
  const { s, configure } = useApp();
  return s.agents.map((a) => (
    <div className="agent-row" key={a.id}>
      <div className="agent-info">
        <div className="agent-icon-box">{a.short}</div>
        <div>
          <div className="agent-name">
            <span>{a.name}</span>
            <span
              className={
                "status-badge " + (a.connected ? "status-done" : "status-todo")
              }
            >
              {a.connected ? "Connected" : "Not connected"}
            </span>
          </div>
          <div className="agent-desc">{a.description}</div>
        </div>
      </div>
      <button
        className={
          "btn btn-sm " + (a.connected ? "btn-secondary" : "btn-primary")
        }
        data-agent-action={a.id}
        onClick={() => configure(a)}
      >
        {a.connected ? "Manage" : "Connect"}
      </button>
    </div>
  ));
}
export function Steps() {
  const { s, steps, setup } = useApp();
  return steps.map((step) => (
    <button
      key={step.id}
      className={
        "onboarding-step-btn " +
        (s.onboarding.steps[step.id] ? "done " : "") +
        (s.step === step.id ? "active" : "")
      }
      data-onboarding-step={step.id}
      onClick={() => setup(step.id)}
    >
      <span className="onboarding-step-check">
        {s.onboarding.steps[step.id] ? "✓" : ""}
      </span>
      <span>{step.label}</span>
      {step.optional && !s.onboarding.steps[step.id] && (
        <span className="onboarding-step-opt">Optional</span>
      )}
    </button>
  ));
}
export function Guide() {
  const {
    s,
    g,
    patch,
    update,
    complete,
    open,
    connectRepo,
    create,
    saveFolder,
  } = useApp();
  switch (s.step) {
    case "github":
      return (
        <>
          <p>
            Choose the GitHub account that owns your repository. This preview
            simulates authorization.
          </p>
          <button
            className="btn btn-primary"
            onClick={() => {
              patch({ github: { ...g, authenticated: true } });
              complete("github");
            }}
          >
            Connect GitHub
          </button>
        </>
      );
    case "repo":
      return g.authenticated ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const values = new FormData(e.currentTarget);
            const ok = await connectRepo(
              String(values.get("repo") || ""),
              String(values.get("branch") || ""),
              g.folder,
            );
            if (ok) patch({ step: "folder" });
          }}
        >
          <label>
            Repository
            <select
              className="select-control"
              name="repo"
              defaultValue={g.repo}
            >
              {s.projects.map((p) => (
                <option key={p.id}>{p.repo}</option>
              ))}
            </select>
          </label>
          <label>
            Branch
            <input
              className="input-control"
              required
              name="branch"
              defaultValue={g.branch}
            />
          </label>
          <button className="btn btn-primary">Save repository</button>
        </form>
      ) : (
        <button
          className="btn btn-primary"
          onClick={() => patch({ step: "github" })}
        >
          Connect GitHub first
        </button>
      );
    case "folder":
      return (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const folder = String(new FormData(e.currentTarget).get("folder"))
              .trim()
              .replace(/\/?$/, "/");
            const ok = await saveFolder(folder);
            if (ok) {
              update((d) => {
                d.github.folder = folder;
                d.settings.defaultFolder = folder;
              });
              complete("folder");
            }
          }}
        >
          <label>
            Folder containing ticket Markdown files
            <input
              className="input-control"
              name="folder"
              defaultValue={g.folder}
              required
              list="folders"
            />
          </label>
          <datalist id="folders">
            <option value="tickets/" />
            <option value=".tickets/" />
          </datalist>
          <button className="btn btn-primary">Save folder</button>
        </form>
      );
    case "agent":
      return (
        <>
          <button
            className="btn btn-primary"
            onClick={() => open("agentsModalBackdrop", { agentConfig: false })}
          >
            Connect a coding agent
          </button>
          <button className="btn btn-subtle" onClick={() => complete("agent")}>
            Skip for now
          </button>
        </>
      );
    case "ticket":
      return (
        <>
          <button className="btn btn-primary" onClick={create}>
            Create ticket
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => {
              complete("ticket");
              open("githubModalBackdrop");
            }}
          >
            Import from GitHub
          </button>
        </>
      );
    default:
      return null;
  }
}
function Password({ id, label }: { id: string; label: string }) {
  const [shown, toggle] = useState(false);
  return (
    <div className="password-input-wrap">
      <input
        id={id}
        name={id}
        className="input-control"
        type={shown ? "text" : "password"}
        aria-label={label}
        placeholder={label}
        minLength={8}
        required
        autoComplete={
          id === "authLoginPassword" ? "current-password" : "new-password"
        }
      />
      <button
        type="button"
        className="password-toggle-btn"
        aria-label={shown ? "Hide password" : "Show password"}
        aria-pressed={shown}
        onClick={() => toggle(!shown)}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
          {shown && <path d="M2 2l20 20" />}
        </svg>
      </button>
    </div>
  );
}
export function Account() {
  const { s, signIn, signUp, signOut, connected, patch, close, notify } =
    useApp();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState("");
  if (connected)
    return (
      <>
        <p>
          {s.account.name} · {s.account.email}
        </p>
        <button
          className="btn btn-secondary"
          id="authLogoutBtn"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await signOut();
              close();
            } finally {
              setBusy(false);
            }
          }}
        >
          Sign out
        </button>
      </>
    );
  if (pending)
    return (
      <>
        <p id="authConfirmMessage">
          Check {pending} for a confirmation link, then sign in.
        </p>
        <button
          className="btn btn-primary"
          id="authConfirmBtn"
          onClick={() => {
            setPending("");
            patch({ signup: false });
          }}
        >
          Go to sign in
        </button>
      </>
    );
  const signup = s.signup;
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fields = Object.fromEntries(new FormData(e.currentTarget)) as Record<
      string,
      string
    >;
    const email = fields.email.trim();
    const password =
      fields[signup ? "authSignupPassword" : "authLoginPassword"];
    if (signup) {
      if (fields.authSignupPassword !== fields.authConfirmPassword)
        return setError("Passwords must match.");
      if (password.length < 8)
        return setError("Password must be at least 8 characters.");
      const firstName = fields.firstName.trim();
      const lastName = fields.lastName.trim();
      if (!firstName || !lastName) return setError("Enter both names.");
      setBusy(true);
      try {
        const result = await signUp(email, password, firstName, lastName);
        if (result.confirmed) {
          close();
          notify("Account created");
        } else setPending(email);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Sign up failed.");
      } finally {
        setBusy(false);
      }
      return;
    }
    setBusy(true);
    try {
      await signIn(email, password);
      close();
      notify("Signed in");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      onSubmit={submit}
      style={{ display: "flex", flexDirection: "column", gap: 14 }}
    >
      {signup && (
        <div className="form-row">
          {["First", "Last"].map((name) => (
            <div key={name} className="form-field">
              <input
                id={"auth" + name + "Name"}
                name={name.toLowerCase() + "Name"}
                className="input-control"
                placeholder={name + " name"}
                aria-label={name + " name"}
                autoComplete={name === "First" ? "given-name" : "family-name"}
                required
              />
            </div>
          ))}
        </div>
      )}
      <input
        id={signup ? "authSignupEmail" : "authLoginEmail"}
        className="input-control"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="Email"
        aria-label="Email"
        required
      />
      <Password
        id={signup ? "authSignupPassword" : "authLoginPassword"}
        label={signup ? "Password (min 8 characters)" : "Password"}
      />
      {signup && <Password id="authConfirmPassword" label="Confirm password" />}
      {error && (
        <span role="alert" id="authError">
          {error}
        </span>
      )}
      <button
        id={signup ? "authSignupBtn" : "authLoginSubmitBtn"}
        className="btn btn-primary auth-primary-btn"
        disabled={busy}
      >
        {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
      </button>
      <div className="auth-switch-row">
        {signup ? "Already have an account?" : "Don't have an account?"}
        <button
          type="button"
          className="auth-switch-link"
          onClick={() => {
            setError("");
            patch({ signup: !signup });
          }}
        >
          {signup ? "Sign in" : "Create account"}
        </button>
      </div>
      <small>
        {signup
          ? "New accounts need email confirmation before signing in."
          : "Use your ticketConfig account to continue."}
      </small>
    </form>
  );
}
export function Messages({ scoped }: { scoped: boolean }) {
  const { s, chatKey } = useApp();
  const messages = scoped ? s.ticketChats[chatKey] || [] : s.messages;
  const end = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const box = end.current?.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages.length]);
  return (
    <>
      <div className="chat-msg assistant">
        Simulated AI assistant · Ask about{" "}
        {scoped ? "this ticket" : "tickets, batches or blockers"}.
      </div>
      {messages.map((m, i) => (
        <div key={i} className={"chat-msg " + m.role}>
          {m.text}
        </div>
      ))}
      <span ref={end} />
    </>
  );
}
