import { useApp } from "./context";
import { Agents, Account } from "./controls";
export function GitHubDialog() {
  const {
    switchProject,
    s,

    close,

    notify,
    project,

    g,
    field,
    f,

    connectRepo,
    disconnectGithub,
    patch,
    complete,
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
          <div className="info-banner" id="githubAuthBanner">
            <div>
              <strong id="githubAuthStatusText">
                {g.authenticated ? "Authenticated" : "Not authenticated"}
              </strong>
              <div
                style={{ fontSize: "12px", color: "var(--text-muted)" }}
                id="githubAuthSubtext"
              >
                {g.authenticated
                  ? g.account
                  : "Sign in to connect a repository."}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              id="githubAuthBtn"
              onClick={() => {
                patch({ github: { ...g, authenticated: true } });
                complete("github");
              }}
            >
              {g.authenticated ? "Authenticated" : "Sign in with GitHub"}
            </button>
          </div>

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
                <select
                  className="select-control"
                  id="githubSwitchProjectSelect"
                  {...field("githubSwitchProjectSelect", project?.id || "")}
                  style={{ flex: "1" }}
                >
                  {s.projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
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

          <div
            id="githubConnectFormSection"
            style={{
              display: !g.connected ? "flex" : "none",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <div className="form-field">
              <label className="field-label" htmlFor="githubRepoSelect">
                Repository
              </label>
              <select
                className="select-control"
                id="githubRepoSelect"
                {...field("githubRepoSelect", g.repo)}
              >
                {s.projects.map((p) => (
                  <option key={p.id}>{p.repo}</option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label className="field-label" htmlFor="githubBranchSelect">
                  Branch
                </label>
                <select
                  className="select-control"
                  id="githubBranchSelect"
                  {...field("githubBranchSelect", g.branch)}
                >
                  <option value="main">main</option>
                  <option value="develop">develop</option>
                  <option value="feat/v0.1-prototype">
                    feat/v0.1-prototype
                  </option>
                </select>
              </div>
              <div className="form-field">
                <input
                  type="text"
                  className="input-control"
                  id="githubFolderInput"
                  {...field("githubFolderInput", g.folder)}

                  placeholder="Ticket folder path"
                  aria-label="Ticket folder path"
                />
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
          <button
            type="button"
            className="btn btn-primary"
            id="githubConnectConfirmBtn"
            onClick={() => {
              if (!g.authenticated) return notify("Sign in to GitHub first.");
              connectRepo(
                f.githubRepoSelect || g.repo,
                f.githubBranchSelect || g.branch,
                f.githubFolderInput || g.folder,
              );
            }}
            style={{ display: !g.connected ? "flex" : "none" }}
          >
            Connect Repository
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
              Connect the coding agents you use for development.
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
            <select
              className="select-control"
              id="agentConfigMethod"
              {...field("agentConfigMethod", "Local CLI")}
            >
              <option value="Local CLI">Local CLI</option>
              <option value="MCP Server">MCP Server</option>
              <option value="IDE Extension">IDE Extension</option>
            </select>
          </div>

          <div className="form-field">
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
              if (f.agentConfigCommand?.trim()) patch({ error: "tested" });
              else notify("Enter a command first.");
            }}
          >
            Test Connection
          </button>
          <button
            type="button"
            className="btn btn-primary"
            id="agentConnectSaveBtn"
            onClick={() => {
              saveAgent(true);
            }}
          >
            Connect Agent
          </button>
        </div>
      </div>
    </div>
  );
}
export function SettingsDialog() {
  const {
    s,
    agents,

    close,
    open,
    g,
    field,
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
              <input
                type="text"
                className="input-control"
                id="settingsFolderInput"
                {...field("settingsFolderInput", s.settings.defaultFolder)}

                placeholder="Default ticket folder"
                aria-label="Default ticket folder"
              />
            </div>
            <div className="form-field">
              <select
                className="select-control"
                id="settingsDefaultAgentSelect"
                {...field(
                  "settingsDefaultAgentSelect",
                  s.settings.defaultAgentId,
                )}
                aria-label="Default coding agent"
              >
                <option value="">None</option>
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <input
              type="text"
              className="input-control"
              id="settingsTicketFormat"
              defaultValue="Markdown with YAML frontmatter"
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
            onClick={async () => {
              const ok = await saveSettings({
                defaultFolder: f.settingsFolderInput || g.folder,
                defaultAgentId:
                  f.settingsDefaultAgentSelect ?? s.settings.defaultAgentId,
              });
              if (ok) close();
            }}
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
export function AuthDialog({ gate = false }: { gate?: boolean }) {
  const { s, close, connected } = useApp();

  return (
    <div
      className={
        "modal-backdrop " +
        (gate || s.dialogs.includes("authModalBackdrop") ? "open" : "")
      }
      id="authModalBackdrop"
      onClick={(e) => {
        if (!gate && e.target === e.currentTarget) close();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="authModalTitle"
    >
      <div className="modal modal-auth">
        <div className="auth-split">
          <div className="auth-brand-panel">
            <div className="auth-brand-top">
              <div className="auth-brand-logo">
                <span className="brand-wordmark">
                  <strong>ticket</strong>
                  <span>Config</span>
                </span>
              </div>
              <h2 className="auth-brand-welcome" id="authBrandWelcome">
                {s.signup ? "Welcome to ticketConfig" : "Welcome back"}
              </h2>
              <p
                className="auth-brand-sub"
                id="authBrandSub"
                style={{ display: s.signup ? "flex" : "none" }}
              >
                ticketConfig is a modern task management tool, built for the ai
                era
              </p>
            </div>

            <div className="auth-ticket-silhouettes" aria-hidden="true">
              <svg
                width="230"
                height="120"
                viewBox="0 0 230 120"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g transform="translate(8 32) rotate(-14)">
                  <path
                    d="M8 0H106C110.418 0 114 3.58172 114 8V22C107.373 22 102 27.3726 102 34C102 40.6274 107.373 46 114 46V60C114 64.4183 110.418 68 106 68H8C3.58172 68 0 64.4183 0 60V46C6.62742 46 12 40.6274 12 34C12 27.3726 6.62742 22 0 22V8C0 3.58172 3.58172 0 8 0Z"
                    fill="rgba(45, 114, 217, 0.14)"
                    stroke="rgba(91, 155, 255, 0.45)"
                    strokeWidth="2"
                  />
                  <line
                    x1="24"
                    y1="24"
                    x2="72"
                    y2="24"
                    stroke="rgba(91, 155, 255, 0.35)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <line
                    x1="24"
                    y1="36"
                    x2="54"
                    y2="36"
                    stroke="rgba(91, 155, 255, 0.25)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </g>
                <g transform="translate(76 64) rotate(-10)">
                  <path
                    d="M8 0H106C110.418 0 114 3.58172 114 8V22C107.373 22 102 27.3726 102 34C102 40.6274 107.373 46 114 46V60C114 64.4183 110.418 68 106 68H8C3.58172 68 0 64.4183 0 60V46C6.62742 46 12 40.6274 12 34C12 27.3726 6.62742 22 0 22V8C0 3.58172 3.58172 0 8 0Z"
                    fill="rgba(16, 65, 155, 0.35)"
                    stroke="rgba(91, 155, 255, 0.55)"
                    strokeWidth="2"
                  />
                  <line
                    x1="24"
                    y1="24"
                    x2="78"
                    y2="24"
                    stroke="rgba(91, 155, 255, 0.42)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <line
                    x1="24"
                    y1="36"
                    x2="60"
                    y2="36"
                    stroke="rgba(91, 155, 255, 0.3)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </g>
              </svg>
            </div>
          </div>

          <div className="auth-form-panel">
            <div className="auth-form-header">
              <div>
                <h2 className="auth-form-title" id="authModalTitle">
                  {connected
                    ? "Your account"
                    : s.signup
                      ? "Create your account"
                      : "Sign in to your account"}
                </h2>
                <p
                  className="auth-form-subtitle"
                  id="authModalSubtitle"
                  style={{ display: connected ? "flex" : "none" }}
                ></p>
              </div>
              {!gate && (
                <button
                  type="button"
                  className="btn btn-subtle btn-sm"
                  onClick={close}
                  data-close="authModalBackdrop"
                  aria-label="Close"
                >
                  ✕
                </button>
              )}
            </div>
            <div
              id="authModalBody"
              style={{ display: "flex", flexDirection: "column", gap: "14px" }}
            >
              {s.notice && !connected && (
                <p className="info-banner" id="authNotice" role="status">
                  {s.notice}
                </p>
              )}
              <Account key={String(s.signup)} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
