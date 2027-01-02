import { useState } from "react";
import { ticketFolder, folderHint } from "../../shared/folder";
import { GitHubPicker } from "./GitHubPicker";
import { Select } from "./Select";
import { useApp } from "./context";
import { Agents, Account } from "./controls";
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
export function AgentsDialog() {
  const {
    s,

    close,

    notify,

    f,
    field,
    selectField,
    saveAgent,
    patch,
    configure,
  } = useApp();

  return (
    <div
      className={
        "modal-backdrop " +
        (s.dialogs.includes("agentsModalBackdrop") ? "open" : "")
      }
      id="agentsModalBackdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="agentsModalTitle"
    >
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title-wrap">
            <h2 className="modal-title" id="agentsModalTitle">
              Coding Agents
            </h2>
            <p className="modal-subtitle" id="agentsModalSubtitle">
              Profiles are local preferences.{" "}
              <a className="guide-link" href="/connection-guide.html">
                Open connection guide
              </a>
            </p>
          </div>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            onClick={close}
            data-close="agentsModalBackdrop"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div
          className="modal-body"
          id="agentsListView"
          style={{ display: !s.agentConfig ? "flex" : "none" }}
        >
          <div className="agent-list" id="agentListContainer">
            <Agents />
          </div>
          <div style={{ paddingTop: "4px" }}>
            <button
              type="button"
              className="btn btn-secondary"
              id="addCustomAgentBtn"
              onClick={() => {
                configure();
              }}
              style={{ width: "100%" }}
            >
              + Add Custom Agent
            </button>
          </div>
        </div>

        <div
          className="modal-body"
          id="agentConfigView"
          style={{ display: s.agentConfig ? "flex" : "none" }}
        >
          <div
            className="info-banner info"
            id="agentTestResultBanner"
            style={{ display: s.error === "tested" ? "flex" : "none" }}
          ></div>

          <div className="form-field">
            <label
              className="field-label desktop-field"
              htmlFor="agentConfigName"
            >
              Agent name *
            </label>
            <input
              type="text"
              className="input-control"
              id="agentConfigName"
              {...field("agentConfigName")}
              placeholder="Agent name *"
              aria-label="Agent name"
            />
          </div>

          <div className="form-field">
            <label className="field-label" htmlFor="agentConfigMethod">
              Connection method
            </label>
            <Select
              id="agentConfigMethod"
              options={["Local CLI", "MCP Server", "IDE Extension"].map(
                (value) => ({ value, label: value }),
              )}
              {...selectField("agentConfigMethod", "Local CLI")}
            />
          </div>

          <div className="form-field">
            <label
              className="field-label desktop-field"
              htmlFor="agentConfigCommand"
            >
              Local command
            </label>
            <input
              type="text"
              className="input-control"
              id="agentConfigCommand"
              {...field("agentConfigCommand")}
              style={{ fontFamily: "var(--font-mono)" }}
              placeholder="Local command or executable"
              aria-label="Local command or executable"
            />
          </div>

          <div className="form-field">
            <label
              className="field-label desktop-field"
              htmlFor="agentConfigDir"
            >
              Working directory
            </label>
            <input
              type="text"
              className="input-control"
              id="agentConfigDir"
              {...field("agentConfigDir")}
              style={{ fontFamily: "var(--font-mono)" }}
              placeholder="Working directory"
              aria-label="Working directory"
            />
          </div>

          <p
            style={{
              margin: "0",
              fontSize: "12px",
              color: "var(--text-subtle)",
            }}
          >
            Illustrative configuration only. No commands are executed or
            credentials stored.
          </p>
        </div>

        <div
          className="modal-footer"
          id="agentsListFooter"
          style={{ display: !s.agentConfig ? "flex" : "none" }}
        >
          <button
            type="button"
            className="btn btn-secondary"
            onClick={close}
            data-close="agentsModalBackdrop"
          >
            Done
          </button>
        </div>

        <div
          className="modal-footer"
          id="agentConfigFooter"
          style={{ display: s.agentConfig ? "flex" : "none" }}
        >
          <button
            type="button"
            className="btn btn-danger-outline"
            id="agentDisconnectBtn"
            onClick={() => {
              saveAgent(false);
            }}
            style={{
              marginRight: "auto",
              display: s.editingAgentId ? "flex" : "none",
            }}
          >
            Disconnect
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            id="agentConfigCancelBtn"
            onClick={() => {
              patch({ agentConfig: false });
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            id="agentTestConnBtn"
            onClick={() => {
              if (f.agentConfigCommand?.trim())
                notify("Command entered. Connection has not been tested.");
              else notify("Enter a command first.");
            }}
          >
            Check command field
          </button>
          <button
            type="button"
            className="btn btn-primary"
            id="agentConnectSaveBtn"
            onClick={() => {
              saveAgent(true);
            }}
          >
            Save profile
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
              <label
                className="field-label desktop-field"
                htmlFor="settingsFolderInput"
              >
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
                className="field-label desktop-field"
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
                  ...s.agents
                    .filter((a) => !a.id.startsWith("custom-"))
                    .map((a) => ({ value: a.id, label: a.name })),
                ]}
                {...selectField(
                  "settingsDefaultAgentSelect",
                  s.settings.defaultAgentId,
                )}
              />
            </div>
          </div>

          <div className="form-field">
            <label
              className="field-label desktop-field"
              htmlFor="settingsTicketFormat"
            >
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
            <span className="field-label">Setup guide</span>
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
