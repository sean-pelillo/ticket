import { AgentGrants } from "./AgentGrants";
import { useState } from "react";
import { ticketFolder, folderHint } from "../../shared/folder";
import { GitHubPicker } from "./GitHubPicker";
import { Select } from "./Select";
import { useApp } from "./context";
import { Account } from "./controls";
export function GitHubDialog() {
  const {
    switchProject,
    s,

    close,

    project,
    g,
    selectField,
    f,
    disconnectGithub,
  } = useApp();

  return (
    <div
      className={
        "modal-backdrop " +
        (s.dialogs.includes("githubModalBackdrop") ? "open" : "")
      }
      id="githubModalBackdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="githubModalTitle"
    >
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title-wrap">
            <h2 className="modal-title" id="githubModalTitle">
              GitHub Repository
            </h2>
          </div>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            onClick={close}
            data-close="githubModalBackdrop"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <div className="modal-body">
          <GitHubPicker />{" "}
          <div
            id="githubCurrentInfoSection"
            style={{
              display: g.connected ? "flex" : "none",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <div
              className="detail-meta-grid"
              style={{ gridTemplateColumns: "1fr 1fr" }}
            >
              <div className="meta-item">
                <span className="meta-label">Repository</span>
                <span className="meta-value" id="ghInfoRepo">
                  {g.repo}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Branch</span>
                <span className="meta-value" id="ghInfoBranch">
                  {g.branch}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Ticket Folder</span>
                <span className="meta-value" id="ghInfoFolder">
                  {g.folder}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Last Synced</span>
                <span className="meta-value" id="ghInfoSynced">
                  {g.lastSynced || "Never"}
                </span>
              </div>
            </div>

            <div
              style={{
                paddingTop: "12px",
                borderTop: "1px solid var(--border-subtle)",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <label
                className="field-label"
                htmlFor="githubSwitchProjectSelect"
              >
                Switch project
              </label>
              <div
                style={{ display: "flex", gap: "8px", alignItems: "center" }}
              >
                <Select
                  id="githubSwitchProjectSelect"
                  options={s.projects.map((p) => ({
                    value: p.id,
                    label: p.name,
                  }))}
                  {...selectField(
                    "githubSwitchProjectSelect",
                    project?.id || "",
                  )}
                  style={{ flex: "1" }}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  id="githubSwitchProjectBtn"
                  onClick={() => {
                    switchProject(
                      f.githubSwitchProjectSelect || project?.id || "",
                    );
                  }}
                >
                  Switch Project
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-danger-outline"
            id="githubDisconnectBtn"
            onClick={async () => {
              await disconnectGithub();
              close();
            }}
            style={{
              marginRight: "auto",
              display: g.connected ? "flex" : "none",
            }}
          >
            Disconnect
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={close}
            data-close="githubModalBackdrop"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
function CopyCommand({ text }: { text: string }) {
  const [label, setLabel] = useState("Copy");
  return (
    <div className="agent-command">
      <pre>
        <code>{text}</code>
      </pre>
      <button
        className="btn btn-secondary"
        aria-live="polite"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setLabel("✓ Copied");
          } catch {
            setLabel("Copy manually");
          }
          setTimeout(() => setLabel("Copy"), 2000);
        }}
      >
        {label}
      </button>
    </div>
  );
}
export function AgentsDialog() {
  const { s, close, refreshWorkspace, project, complete } = useApp();
  const [selected, select] = useState("");
  const [checked, setChecked] = useState("");
  const agent = s.agents.find((item) => item.id === selected);
  const status = (lastSeen: string) =>
    lastSeen
      ? "Last MCP connection · " + new Date(lastSeen).toLocaleString()
      : "No connection recorded";
  function done() {
    if (s.step === "agent" && s.agents.some((a) => a.lastSeen))
      complete("agent");
    close();
  }
  return (
    <div
      id="agentsModalBackdrop"
      className="modal-backdrop open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="agentsModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title-wrap">
            <h2 id="agentsModalTitle" className="modal-title">
              {agent?.name || "Coding agents"}
            </h2>
            <p className="modal-subtitle">
              <a
                className="guide-link"
                href="/connection-guide.html"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open connection guide
              </a>
            </p>
          </div>
          <button className="btn btn-subtle" aria-label="Close" onClick={close}>
            ✕
          </button>
        </div>
        <div className="modal-body">
          {!s.account.loggedIn ? (
            <p>Sign in to ticketConfig to check agent connections.</p>
          ) : (
            <>
              <div className="agent-account">
                <strong>{s.account.email}</strong>
                <br />
                {project?.name || "No active project"} · Choose one project
                during hosted sign-in.
              </div>
              {s.agentStatusUnavailable && (
                <p role="alert">
                  Connection history unavailable. Refresh to retry.
                </p>
              )}
              {agent ? (
                <section className="agent-instructions">
                  <p role="status">
                    {!s.agentStatusUnavailable && status(agent.lastSeen)}
                  </p>
                  <p>{agent.setup}</p>
                  <CopyCommand text={agent.command} />
                  {agent.id === "codex" && (
                    <details>
                      <summary>Browser didn’t open?</summary>
                      <CopyCommand text="codex mcp login ticketconfig-hosted" />
                    </details>
                  )}
                  <p>
                    Sign in with your ticketConfig account in the browser and
                    approve one project. Then ask your agent
                  </p>
                  <CopyCommand
                    text={
                      agent.id === "copilot"
                        ? "Use the ticketconfig-hosted MCP server to list my ticketConfig projects without making changes. If unavailable, stop and tell me. Do not use GitHub Issues or the terminal."
                        : "List my ticketConfig projects without making changes."
                    }
                  />
                  <details>
                    <summary>Disconnect</summary>
                    <p>
                      Revoke access in Settings → Manage agent access. Remove
                      the server in your client.
                    </p>
                    {agent.remove.startsWith("codex") ||
                    agent.remove.startsWith("claude") ? (
                      <CopyCommand text={agent.remove} />
                    ) : (
                      <p>{agent.remove}</p>
                    )}
                  </details>
                </section>
              ) : (
                <div className="agent-list" id="agentListContainer">
                  {s.agents.map((a) => (
                    <button
                      type="button"
                      key={a.id}
                      className="agent-row"
                      data-agent-action={a.id}
                      onClick={() => {
                        select(a.id);
                        setChecked("");
                      }}
                    >
                      <span className="agent-icon-box">{a.short}</span>
                      <span style={{ flex: 1 }}>
                        <span className="agent-name">{a.name}</span>
                        <span className="agent-desc">
                          {s.agentStatusUnavailable
                            ? "Status unavailable"
                            : status(a.lastSeen)}
                        </span>
                      </span>
                      <span aria-hidden="true">›</span>
                    </button>
                  ))}
                </div>
              )}
              <small role="status">
                {checked ||
                  "Connection times show successful sign-ins by client type. Agents can edit and delete tickets. Review each tool request."}
              </small>
            </>
          )}
        </div>
        <div className="modal-footer">
          {agent && (
            <button
              className="btn btn-subtle"
              onClick={() => {
                select("");
                setChecked("");
              }}
            >
              Back
            </button>
          )}
          {s.account.loggedIn && (
            <button
              className="btn btn-secondary"
              id="agentTestConnBtn"
              disabled={s.refreshing}
              onClick={async () => {
                const refreshed = await refreshWorkspace();
                setChecked(
                  refreshed
                    ? "Checked at " +
                        new Date().toLocaleTimeString() +
                        ". Check the last connection time above."
                    : "Refresh failed. Try again.",
                );
              }}
            >
              {s.refreshing ? "Checking…" : "Refresh"}
            </button>
          )}
          <button className="btn btn-primary" id="agentDoneBtn" onClick={done}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
export function SettingsDialog() {
  const [saving, setSaving] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const {
    s,
    project,

    close,
    open,
    g,
    field,
    selectField,
    f,

    update,
    saveSettings,
  } = useApp();

  return (
    <div
      className={
        "modal-backdrop " +
        (s.dialogs.includes("settingsModalBackdrop") ? "open" : "")
      }
      id="settingsModalBackdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settingsModalTitle"
    >
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title-wrap">
            <h2 className="modal-title" id="settingsModalTitle">
              Settings
            </h2>
          </div>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            onClick={close}
            data-close="settingsModalBackdrop"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <div className="modal-body">
          <div className="form-field">
            <AgentGrants />
            <label className="field-label">Connected repository</label>
            <div className="info-banner">
              <span
                id="settingsRepoDisplay"
                style={{ fontFamily: "var(--font-mono)", fontSize: "12px" }}
              >
                {g.connected ? g.repo : "Not connected"}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                id="settingsChangeRepoBtn"
                onClick={() => {
                  open("githubModalBackdrop");
                }}
              >
                Configure
              </button>
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="field-label" htmlFor="settingsFolderInput">
                Default ticket folder
              </label>
              <input
                type="text"
                className="input-control"
                id="settingsFolderInput"
                disabled={!project || saving}
                onBlur={(e) => setInvalid(!ticketFolder(e.target.value))}
                aria-invalid={
                  invalid && !ticketFolder(f.settingsFolderInput ?? g.folder)
                }
                aria-describedby="folderFeedback"
                {...field("settingsFolderInput", s.settings.defaultFolder)}

                placeholder="Default ticket folder"
                aria-label="Default ticket folder"
              />
              <small id="folderFeedback" role="alert">
                {!project
                  ? "Open a project to edit settings."
                  : invalid && !ticketFolder(f.settingsFolderInput ?? g.folder)
                    ? folderHint
                    : ""}
              </small>
            </div>
            <div className="form-field">
              <label
                className="field-label"
                htmlFor="settingsDefaultAgentSelect"
              >
                Default coding agent
              </label>
              <Select
                id="settingsDefaultAgentSelect"
                disabled={!project || saving}
                ariaLabel="Default coding agent"
                options={[
                  { value: "", label: "None" },
                  ...s.agents.map((a) => ({ value: a.id, label: a.name })),
                ]}
                {...selectField(
                  "settingsDefaultAgentSelect",
                  s.settings.defaultAgentId,
                )}
              />
            </div>
          </div>

          <div className="form-field">
            <label className="field-label" htmlFor="settingsTicketFormat">
              Ticket format
            </label>
            <input
              type="text"
              className="input-control"
              id="settingsTicketFormat"
              defaultValue="Markdown with JSON metadata"
              placeholder="Default ticket format"
              aria-label="Default ticket format"
              readOnly
              style={{ background: "var(--bg-subtle)" }}
            />
          </div>

          <div
            style={{
              paddingTop: "8px",
              borderTop: "1px solid var(--border-subtle)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <a
              className="guide-link"
              id="userGuideLink"
              href="/user-guide.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              User guide
            </a>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              id="reopenOnboardingBtn"
              onClick={() => {
                update((d) => {
                  d.onboarding.collapsed = false;
                  d.onboarding.dismissed = false;
                });
                close();
              }}
            >
              Reopen setup
            </button>
          </div>
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={close}
            data-close="settingsModalBackdrop"
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            id="saveSettingsBtn"
            disabled={!project || saving}
            onClick={async () => {
              if (!ticketFolder(f.settingsFolderInput ?? g.folder)) {
                setInvalid(true);
                return;
              }
              setSaving(true);
              try {
                const ok = await saveSettings({
                  defaultFolder: f.settingsFolderInput || g.folder,
                  defaultAgentId:
                    f.settingsDefaultAgentSelect ?? s.settings.defaultAgentId,
                });
                if (ok) close();
              } finally {
                setSaving(false);
              }
            }}
          >
            {saving ? "Saving…" : "Save Settings"}
          </button>
        </div>
      </div>
    </div>
  );
}
export function AuthDialog({ gate = false }: { gate?: boolean }) {
  const { s, close, patch } = useApp();
  const isOpen = gate
    ? !s.authDismissed
    : s.dialogs.includes("authModalBackdrop") || s.passwordRecovery;

  function dismissBackdrop() {
    if (s.passwordRecovery) return;
    if (gate) patch({ authDismissed: true });
    else close();
  }

  return (
    <div
      className={"modal-backdrop auth-backdrop " + (isOpen ? "open" : "")}
      id="authModalBackdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) dismissBackdrop();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="authModalTitle"
    >
      <div className="modal modal-auth">
        <Account key={String(s.signup)} gate={gate} />
      </div>
    </div>
  );
}
