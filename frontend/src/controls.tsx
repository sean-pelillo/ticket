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
function GoogleIcon() {
  return (
    <svg
      className="auth-google-icon"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.71-.06-1.23-.2-1.77H12v3.21h5.52c-.11.8-.72 2-2.07 2.81l-.02.12 3 2.32.21.02c1.92-1.77 3.02-4.38 3.02-6.71z"
      />
      <path
        fill="#34A853"
        d="M12 21.75c2.75 0 5.05-.9 6.74-2.45l-3.21-2.49c-.86.6-2.01 1.02-3.53 1.02-2.71 0-5.01-1.79-5.83-4.26l-.12.01-3.09 2.39-.04.11A10.49 10.49 0 0 0 12 21.75z"
      />
      <path
        fill="#FBBC05"
        d="M6.17 13.57a6.44 6.44 0 0 1 0-4.13V9.31L2.96 6.86l-.1.05a10.5 10.5 0 0 0 0 9.18l.1.05 3.21-2.44z"
      />
      <path
        fill="#EA4335"
        d="M12 6.17c1.92 0 3.21.83 3.95 1.52l2.88-2.81C17.05 3.25 14.75 2.25 12 2.25a10.49 10.49 0 0 0-9.34 5.76l3.21 2.49C6.99 7.96 9.29 6.17 12 6.17z"
      />
    </svg>
  );
}

function Password({
  id,
  label,
  placeholder = label,
}: {
  id: string;
  label: string;
  placeholder?: string;
}) {
  const [shown, toggle] = useState(false);
  const current = id === "authLoginPassword";
  return (
    <div className="password-input-wrap auth-password-wrap">
      <input
        id={id}
        name={id}
        className="input-control auth-input"
        type={shown ? "text" : "password"}
        aria-label={label}
        placeholder={placeholder}
        minLength={8}
        required
        autoComplete={current ? "current-password" : "new-password"}
      />
      <button
        type="button"
        id={id + "Toggle"}
        className="password-toggle-btn"
        aria-label={shown ? "Hide password" : "Show password"}
        aria-pressed={shown}
        onClick={() => toggle(!shown)}
      >
        {shown ? (
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
            <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
            <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
            <line x1="2" x2="22" y1="2" y2="22" />
          </svg>
        ) : (
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
}

export function Account({ gate = false }: { gate?: boolean }) {
  const {
    s,
    signIn,
    signUp,
    signInWithGoogle,
    requestPasswordReset,
    updatePassword,
    signOut,
    connected,
    patch,
    close,
    notify,
  } = useApp();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState("");
  const [forgot, setForgot] = useState(false);
  const [resetSent, setResetSent] = useState("");
  const signup = s.signup;
  const recovery = s.passwordRecovery;

  function dismiss() {
    if (recovery) return;
    setError("");
    setForgot(false);
    setResetSent("");
    if (gate) {
      patch({ authDismissed: true });
      return;
    }
    close();
  }

  const eyebrow = recovery
    ? "Password recovery"
    : connected && !forgot
      ? "Signed in"
      : forgot
        ? "Reset your password"
        : pending
          ? "One more step"
          : signup
            ? "Create your account"
            : "Please enter your details";
  const title = recovery
    ? "Set a new password"
    : connected && !forgot
      ? "Your account"
      : forgot
        ? "Forgot password?"
        : pending
          ? "Check your email"
          : signup
            ? "Welcome"
            : "Welcome back";
  const showTabs = !connected && !recovery && !forgot;

  const shell = (content: React.ReactNode, footer?: React.ReactNode) => (
    <div
      className={
        "auth-card " + (signup && !forgot && !recovery ? "is-signup" : "")
      }
    >
      {!recovery && (
        <button
          type="button"
          className="auth-close-btn"
          aria-label="Close"
          onClick={dismiss}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      )}
      <div className="auth-card-head">
        <p className="auth-eyebrow">{eyebrow}</p>
        <h2 className="auth-title" id="authModalTitle">
          {title}
        </h2>
      </div>
      {showTabs && (
        <div className="auth-tabs" role="tablist" aria-label="Authentication">
          <button
            type="button"
            role="tab"
            id="authTabSignin"
            aria-selected={!signup}
            className={"auth-tab " + (!signup ? "active" : "")}
            onClick={() => {
              setError("");
              patch({ signup: false });
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            id="authTabSignup"
            aria-selected={signup}
            className={"auth-tab " + (signup ? "active" : "")}
            onClick={() => {
              setError("");
              patch({ signup: true });
            }}
          >
            Create account
          </button>
        </div>
      )}
      {content}
      {footer && <div className="auth-footer">{footer}</div>}
    </div>
  );

  if (recovery) {
    async function submitRecovery(e: React.FormEvent<HTMLFormElement>) {
      e.preventDefault();
      setError("");
      const fields = Object.fromEntries(
        new FormData(e.currentTarget),
      ) as Record<string, string>;
      const password = fields.authNewPassword;
      if (password.length < 8)
        return setError("Password must be at least 8 characters.");
      if (password !== fields.authResetConfirmPassword)
        return setError("Passwords must match.");
      setBusy(true);
      try {
        await updatePassword(password);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not update password.",
        );
      } finally {
        setBusy(false);
      }
    }
    return shell(
      <div className="auth-body">
        <form
          className="auth-form auth-swap-anim"
          onSubmit={submitRecovery}
          onChange={() => error && setError("")}
        >
          <p className="auth-copy">
            Choose a strong password for your ticketConfig account.
          </p>
          <Password
            id="authNewPassword"
            label="New password (8+ characters)"
            placeholder="New password (8+ characters)"
          />
          <Password
            id="authResetConfirmPassword"
            label="Confirm new password"
            placeholder="Confirm new password"
          />
          {error && (
            <div role="alert" id="authError" className="auth-error">
              {error}
            </div>
          )}
          <button
            id="authResetPasswordBtn"
            className="btn btn-primary auth-primary-btn"
            disabled={busy}
          >
            {busy ? "Updating…" : "Update password"}
          </button>
        </form>
      </div>,
    );
  }

  if (connected) {
    return shell(
      <div className="auth-body auth-swap-anim">
        <div className="auth-account-card">
          <div>
            <div className="auth-account-name">
              {s.account.name || "Signed in user"}
            </div>
            <div className="auth-account-email">{s.account.email}</div>
          </div>
          <span className="status-badge status-done">Signed in</span>
        </div>
        <button
          className="btn btn-primary auth-primary-btn"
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
      </div>,
    );
  }

  if (forgot) {
    const backToSignIn = () => {
      setForgot(false);
      setResetSent("");
      setError("");
    };
    return shell(
      resetSent ? (
        <div className="auth-body auth-swap-anim">
          <div className="auth-message-card" role="status">
            <strong>Check your email</strong>
            <p id="authResetSentMessage">
              We sent a password reset link to <strong>{resetSent}</strong>.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary auth-primary-btn"
            id="authForgotBackBtn"
            onClick={backToSignIn}
          >
            Back to sign in
          </button>
        </div>
      ) : (
        <div className="auth-body">
          <form
            className="auth-form auth-swap-anim"
            onChange={() => error && setError("")}
            onSubmit={async (e) => {
              e.preventDefault();
              setError("");
              const fields = Object.fromEntries(
                new FormData(e.currentTarget),
              ) as Record<string, string>;
              const email = fields.email.trim();
              setBusy(true);
              try {
                await requestPasswordReset(email);
                setResetSent(email);
              } catch (err) {
                setError(
                  err instanceof Error
                    ? err.message
                    : "Could not send reset email.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            <p className="auth-copy">
              Enter your email address and we&apos;ll send you a reset link.
            </p>
            <input
              id="authForgotEmail"
              name="email"
              className="input-control auth-input"
              type="email"
              autoComplete="email"
              placeholder="Email address"
              aria-label="Email address"
              required
            />
            {error && (
              <div role="alert" id="authError" className="auth-error">
                {error}
              </div>
            )}
            <button
              id="authForgotSubmitBtn"
              className="btn btn-primary auth-primary-btn"
              disabled={busy}
            >
              {busy ? "Sending…" : "Send reset link"}
            </button>
          </form>
        </div>
      ),
      <>
        Remember your password?{" "}
        <button
          type="button"
          className="auth-switch-link"
          onClick={backToSignIn}
        >
          Sign in
        </button>
      </>,
    );
  }

  if (pending) {
    return shell(
      <div className="auth-body auth-swap-anim">
        <div className="auth-message-card" role="status">
          <strong>Confirm your email</strong>
          <p id="authConfirmMessage">
            Check <strong>{pending}</strong> for a confirmation link, then sign
            in.
          </p>
        </div>
        <button
          className="btn btn-primary auth-primary-btn"
          id="authConfirmBtn"
          onClick={() => {
            setPending("");
            patch({ signup: false });
          }}
        >
          Go to sign in
        </button>
      </div>,
      <>
        Already have an account?{" "}
        <button
          type="button"
          className="auth-switch-link"
          onClick={() => {
            setPending("");
            patch({ signup: false });
          }}
        >
          Sign in
        </button>
      </>,
    );
  }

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

  return shell(
    <div className="auth-body">
      {s.notice && (
        <p className="auth-notice" id="authNotice" role="status">
          {s.notice}
        </p>
      )}
      <form
        className="auth-form auth-swap-anim"
        onSubmit={submit}
        onChange={() => error && setError("")}
      >
        {signup && (
          <div className="auth-row">
            {[
              ["First", "First name", "given-name"],
              ["Last", "Last name", "family-name"],
            ].map(([name, placeholder, autocomplete]) => (
              <input
                key={name}
                id={"auth" + name + "Name"}
                name={name.toLowerCase() + "Name"}
                className="input-control auth-input"
                placeholder={placeholder}
                aria-label={placeholder}
                autoComplete={autocomplete}
                required
              />
            ))}
          </div>
        )}
        <input
          id={signup ? "authSignupEmail" : "authLoginEmail"}
          className="input-control auth-input"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Email address"
          aria-label="Email address"
          required
        />
        <Password
          id={signup ? "authSignupPassword" : "authLoginPassword"}
          label={signup ? "Password (8+ characters)" : "Password"}
          placeholder={signup ? "Password (8+ characters)" : "Password"}
        />
        {signup && (
          <Password id="authConfirmPassword" label="Confirm password" />
        )}
        {!signup && (
          <div className="auth-forgot-row">
            <button
              type="button"
              id="authForgotPasswordBtn"
              className="auth-link-btn"
              onClick={() => {
                setForgot(true);
                setError("");
              }}
            >
              Forgot password?
            </button>
          </div>
        )}
        {error && (
          <div role="alert" id="authError" className="auth-error">
            {error}
          </div>
        )}
        <button
          id={signup ? "authSignupBtn" : "authLoginSubmitBtn"}
          className="btn btn-primary auth-primary-btn"
          disabled={busy}
        >
          {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
        </button>
      </form>
      <button
        type="button"
        id="authGoogleBtn"
        className="auth-google-btn"
        disabled={busy}
        onClick={async () => {
          setError("");
          setBusy(true);
          try {
            await signInWithGoogle();
          } catch (err) {
            setError(
              err instanceof Error ? err.message : "Google sign-in failed.",
            );
            setBusy(false);
          }
        }}
      >
        <GoogleIcon />
        <span>{signup ? "Sign up with Google" : "Sign in with Google"}</span>
      </button>
    </div>,
    <>
      {signup ? "Already have an account?" : "Don't have an account?"}{" "}
      <button
        type="button"
        className="auth-switch-link"
        onClick={() => {
          setError("");
          patch({ signup: !signup });
        }}
      >
        {signup ? "Sign in" : "Sign up"}
      </button>
    </>,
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
