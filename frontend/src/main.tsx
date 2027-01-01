import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { start } from "./controller.js";
import "./prototype.css";
function Header() {
  return (
    <header className="app-header">
      <div className="header-left">
        <a
          href="#dashboard"
          className="brand"
          id="brandLink"
          data-tooltip="ticketConfig Home"
          data-tooltip-pos="bottom"
          aria-label="ticketConfig Home"
        >
          <span className="brand-wordmark">
            <strong>ticket</strong>
            <span>Config</span>
          </span>
        </a>

        <nav className="header-nav" aria-label="Primary navigation">
          <button
            type="button"
            className="nav-item active"
            id="navDashboardBtn"
            aria-label="Tickets"
            data-tooltip="Tickets"
            data-tooltip-pos="bottom"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 10.5 12 3l9 7.5" />
              <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
            </svg>
            <span className="nav-item-label">Tickets</span>
          </button>
          <button
            type="button"
            className="nav-item"
            id="navBacklogBtn"
            aria-label="Backlog"
            data-tooltip="Backlog"
            data-tooltip-pos="bottom"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m12 2 9 4.5-9 4.5-9-4.5Z" />
              <path d="m3 12 9 4.5 9-4.5" />
              <path d="m3 17.5 9 4.5 9-4.5" />
            </svg>
            <span className="nav-item-label">Backlog</span>
          </button>
          <button
            type="button"
            className="nav-item"
            id="navProjectsBtn"
            aria-label="Projects"
            data-tooltip="Projects"
            data-tooltip-pos="bottom"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 3a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2H8" />
              <path d="M4 17a2 2 0 0 1 2-2h2V5a2 2 0 0 0-2-2" />
              <path d="m10.5 13.5 2.5-2.5 2 2 3.5-3.5" />
              <path d="M16 9.5h2.5V12" />
              <path d="M10.5 16.5h8" />
            </svg>
            <span className="nav-item-label">Projects</span>
          </button>
        </nav>
      </div>

      <div className="header-right">
        <button
          type="button"
          className="header-btn"
          id="openAgentsBtn"
          data-tooltip="Connect AI tools"
          data-tooltip-pos="bottom"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5v14" />
            <path d="M5 12h14" />
          </svg>
          <span>Connect AI</span>
        </button>

        <button
          type="button"
          className="header-btn"
          id="headerGithubBtn"
          data-tooltip="GitHub connection & repository"
          data-tooltip-pos="bottom"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
          </svg>
          <span id="headerGithubLabel">Connect GitHub</span>
        </button>

        <button
          type="button"
          className="header-icon-btn"
          id="openSettingsBtn"
          aria-label="Settings"
          data-tooltip="Settings"
          data-tooltip-pos="bottom"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </button>

        <button
          type="button"
          className="header-icon-btn header-profile-btn"
          id="headerProfileBtn"
          aria-label="Account"
          data-tooltip="Sign in / Account"
          data-tooltip-pos="bottom"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        </button>
      </div>
    </header>
  );
}
function Tickets() {
  return (
    <main className="dashboard-main" id="ticketsView">
      <div className="dashboard-header">
        <div className="dashboard-title-group">
          <h1 className="page-title" id="dashboardProjectTitle">
            ticket
          </h1>
          <span
            className="sync-timestamp"
            id="lastSyncedLabel"
            style={{ marginLeft: "0" }}
          >
            Last synced: Never
          </span>
        </div>

        <div className="dashboard-actions">
          <button
            type="button"
            className="btn btn-secondary"
            id="syncBtn"
            data-tooltip="Sync tickets with GitHub"
          >
            <svg
              id="syncIcon"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
              <path d="M21 3v5h-5" />
              <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
              <path d="M8 16H3v5" />
            </svg>
            <span id="syncBtnLabel">Sync</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            id="newTicketBtn"
            data-tooltip="Create a new ticket"
          >
            + New Ticket
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div
          className="search-wrap"
          id="dashboardSearchWrap"
          data-tooltip="Search tickets"
        >
          <button
            type="button"
            className="search-icon-btn"
            id="dashboardSearchToggleBtn"
            aria-label="Search tickets"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </button>
          <input
            type="search"
            className="input-control"
            id="searchInput"
            placeholder="Search tickets..."
            aria-label="Search tickets"
          />
        </div>

        <div className="filter-group">
          <div className="batch-selector-wrap">
            <button
              type="button"
              className="batch-selector-btn"
              id="batchSelectorBtn"
              aria-haspopup="listbox"
              aria-expanded="false"
              aria-label="Filter by batch"
            >
              <span
                id="batchSelectorLabel"
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                001 | Auth &amp; GitHub Sync
              </span>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ flexShrink: "0", color: "rgba(255,255,255,0.9)" }}
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            <div
              className="batch-selector-popover"
              id="batchSelectorPopover"
              role="listbox"
              aria-label="Select batch"
            >
              <div
                className="search-wrap search-wrap-compact"
                id="batchSearchWrap"
                data-tooltip="Search batches"
              >
                <button
                  type="button"
                  className="search-icon-btn"
                  id="batchSearchToggleBtn"
                  aria-label="Search batches"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                </button>
                <input
                  type="search"
                  className="input-control"
                  id="batchSearchInput"
                  placeholder="Search batches..."
                  aria-label="Search batches"
                />
              </div>
              <div className="batch-options-list" id="batchOptionsList"></div>
            </div>
          </div>
        </div>

        <div className="toolbar-right">
          <span className="ticket-count-label" id="ticketCountLabel">
            0 tickets
          </span>
          <div className="batch-progress-row" id="batchProgressWrap">
            <div className="batch-progress-track">
              <div
                className="batch-progress-fill"
                id="batchProgressFill"
                style={{ width: "0%" }}
              ></div>
            </div>
            <span className="batch-progress-text" id="batchProgressText">
              0 / 0 closed
            </span>
          </div>
        </div>
      </div>

      <div className="batch-lock-banner" id="batchLockBanner" role="status">
        <span id="batchLockBannerText"></span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          id="batchLockJumpBtn"
        >
          Open Previous Batch
        </button>
      </div>

      <div className="board-columns" id="ticketGrid"></div>
    </main>
  );
}
function Backlog() {
  return (
    <main
      className="dashboard-main"
      id="backlogView"
      style={{ display: "none" }}
    >
      <div className="dashboard-header">
        <div className="dashboard-title-group">
          <h1 className="page-title">Backlog</h1>
          <span
            className="sync-timestamp"
            id="backlogSummaryLabel"
            style={{ marginLeft: "0" }}
          >
            0 batches · 0 unbatched
          </span>
        </div>

        <div className="dashboard-actions">
          <button
            type="button"
            className="btn btn-secondary"
            id="backlogNewTicketBtn"
          >
            + New Ticket
          </button>
          <button type="button" className="btn btn-primary" id="newBatchBtn">
            + New Batch
          </button>
        </div>
      </div>

      <div className="backlog-batches-list" id="backlogBatchesList"></div>

      <section
        className="unbatched-section"
        id="unbatchedSection"
        aria-label="Unbatched Tickets"
      >
        <div
          className="unbatched-header"
          id="unbatchedHeader"
          role="button"
          tabIndex={0}
          aria-expanded="true"
        >
          <div className="unbatched-title-row">
            <h2 className="unbatched-title">Unbatched Tickets</h2>
            <span className="batch-card-count" id="unbatchedCount">
              0
            </span>
          </div>
          <svg
            id="unbatchedChevron"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
        <div className="unbatched-list" id="unbatchedList"></div>
      </section>
    </main>
  );
}
function Projects() {
  return (
    <main
      className="dashboard-main"
      id="projectsView"
      style={{ display: "none" }}
    >
      <div className="dashboard-header">
        <div className="dashboard-title-group">
          <h1 className="page-title">Projects</h1>
          <span
            className="sync-timestamp"
            id="projectsCountLabel"
            style={{ marginLeft: "0" }}
          >
            3 connected repositories
          </span>
        </div>
      </div>
      <div className="projects-grid" id="projectsGrid"></div>
    </main>
  );
}
function Setup() {
  return (
    <aside
      className="onboarding-pane"
      id="onboardingPane"
      aria-label="Setup Step"
    >
      <div className="onboarding-pane-header">
        <h2 className="onboarding-pane-title" id="onboardingPaneTitle">
          Setup
        </h2>
        <button
          type="button"
          className="btn btn-subtle btn-sm"
          id="closeOnboardingPaneBtn"
          aria-label="Close setup pane"
          data-tooltip="Close setup pane"
          data-tooltip-pos="left"
        >
          ✕
        </button>
      </div>
      <div className="onboarding-pane-body" id="onboardingPaneBody"></div>
      <div className="onboarding-pane-footer" id="onboardingPaneFooter"></div>
    </aside>
  );
}
function Dock() {
  return (
    <div className="floating-dock" id="floatingDock">
      <div className="ai-floating-wrap">
        <section
          className="ai-floating-card"
          id="aiFloatingCard"
          aria-label="AI Assistant"
        >
          <div className="assistant-header">
            <div className="assistant-title">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#0052CC"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                <path d="M20 3v4" />
                <path d="M22 5h-4" />
              </svg>
              <span>AI Assistant</span>
            </div>
            <button
              type="button"
              className="btn btn-subtle btn-sm"
              id="collapseFloatingAiBtn"
              data-tooltip="Collapse AI Assistant"
              data-tooltip-pos="left"
              aria-label="Collapse AI Assistant"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          </div>

          <div className="assistant-messages" id="assistantMessages"></div>

          <div className="assistant-input-area">
            <form className="assistant-form" id="assistantForm">
              <input
                type="text"
                className="input-control"
                id="assistantInput"
                placeholder="Ask about batches, tickets, blockers..."
                autoComplete="off"
              />
              <button type="submit" className="btn btn-primary">
                Send
              </button>
            </form>
          </div>
        </section>

        <button
          type="button"
          className="ai-launcher-btn"
          id="aiLauncherBtn"
          data-tooltip="Open AI Assistant"
          data-tooltip-pos="left"
          aria-label="AI Assistant"
          aria-expanded="false"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0052CC"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
            <path d="M20 3v4" />
            <path d="M22 5h-4" />
          </svg>
        </button>
      </div>

      <section
        className="onboarding-card"
        id="onboardingCard"
        aria-label="Get started"
      >
        <div
          className="onboarding-card-header"
          id="onboardingCardToggle"
          role="button"
          tabIndex={0}
          aria-expanded="true"
        >
          <div className="onboarding-card-title-row">
            <span className="onboarding-card-title">Get started</span>
            <span className="onboarding-count" id="onboardingCount">
              0/6
            </span>
          </div>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            id="onboardingCollapseBtn"
            data-tooltip="Toggle setup guide"
            data-tooltip-pos="left"
            aria-label="Collapse setup guide"
            style={{ height: "24px", padding: "0 6px" }}
          >
            <svg
              id="onboardingChevron"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
        <div className="onboarding-progress-track">
          <div
            className="onboarding-progress-fill"
            id="onboardingProgressFill"
          ></div>
        </div>
        <div className="onboarding-steps-list" id="onboardingStepsList"></div>
      </section>
    </div>
  );
}
function GithubmodalDialog() {
  return (
    <div
      className="modal-backdrop"
      id="githubModalBackdrop"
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
            data-close="githubModalBackdrop"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <div className="modal-body">
          <div className="info-banner" id="githubAuthBanner">
            <div>
              <strong id="githubAuthStatusText">Not connected</strong>
              <div
                style={{ fontSize: "12px", color: "var(--text-muted)" }}
                id="githubAuthSubtext"
              >
                Authenticate to select a repository and branch.
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              id="githubAuthBtn"
            >
              Connect GitHub account
            </button>
          </div>

          <div
            id="githubCurrentInfoSection"
            style={{ display: "none", flexDirection: "column", gap: "12px" }}
          >
            <div
              className="detail-meta-grid"
              style={{ gridTemplateColumns: "1fr 1fr" }}
            >
              <div className="meta-item">
                <span className="meta-label">Repository</span>
                <span className="meta-value" id="ghInfoRepo">
                  sean-pelillo/ticket
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Branch</span>
                <span className="meta-value" id="ghInfoBranch">
                  main
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Ticket Folder</span>
                <span className="meta-value" id="ghInfoFolder">
                  tickets/
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Last Synced</span>
                <span className="meta-value" id="ghInfoSynced">
                  Never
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
                  style={{ flex: "1" }}
                ></select>
                <button
                  type="button"
                  className="btn btn-primary"
                  id="githubSwitchProjectBtn"
                >
                  Switch Project
                </button>
              </div>
            </div>
          </div>

          <div
            id="githubConnectFormSection"
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
          >
            <div className="form-field">
              <label className="field-label" htmlFor="githubRepoSelect">
                Repository
              </label>
              <select className="select-control" id="githubRepoSelect">
                <option value="sean-pelillo/ticket">sean-pelillo/ticket</option>
                <option value="sean-pelillo/agent-runner">
                  sean-pelillo/agent-runner
                </option>
                <option value="sean-pelillo/docs-site">
                  sean-pelillo/docs-site
                </option>
              </select>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label className="field-label" htmlFor="githubBranchSelect">
                  Branch
                </label>
                <select className="select-control" id="githubBranchSelect">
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
                  defaultValue="tickets/"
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
            style={{ marginRight: "auto", display: "none" }}
          >
            Disconnect
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            data-close="githubModalBackdrop"
          >
            Close
          </button>
          <button
            type="button"
            className="btn btn-primary"
            id="githubConnectConfirmBtn"
          >
            Connect Repository
          </button>
        </div>
      </div>
    </div>
  );
}
function CreateticketDialog() {
  return (
    <div
      className="modal-backdrop"
      id="createTicketBackdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="createTicketTitle"
    >
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title-wrap">
            <h2 className="modal-title" id="createTicketTitle">
              Create Ticket
            </h2>
            <p className="modal-subtitle">
              Mock ID:{" "}
              <span
                id="newTicketPreviewId"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                TK-010
              </span>
            </p>
          </div>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            data-close="createTicketBackdrop"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <form id="createTicketForm" noValidate>
          <div className="modal-body">
            <div className="form-field">
              <input
                type="text"
                className="input-control"
                id="createTitleInput"
                placeholder="Ticket title *"
                aria-label="Ticket title"
                required
              />
              <span className="field-error" id="createTitleError">
                Ticket title is required.
              </span>
            </div>

            <div className="form-field">
              <textarea
                className="textarea-control"
                id="createDescInput"
                placeholder="Description *"
                aria-label="Description"
                required
              ></textarea>
              <span className="field-error" id="createDescError">
                Description is required.
              </span>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
              }}
            >
              <div className="form-field">
                <label className="field-label" htmlFor="createTypeSelect">
                  Ticket type
                </label>
                <select className="select-control" id="createTypeSelect">
                  <option value="Feature">Feature</option>
                  <option value="Bug">Bug</option>
                  <option value="Improvement">Improvement</option>
                  <option value="Technical Debt">Technical Debt</option>
                  <option value="Documentation">Documentation</option>
                </select>
              </div>
              <div className="form-field">
                <label className="field-label" htmlFor="createStatusSelect">
                  Status
                </label>
                <select className="select-control" id="createStatusSelect">
                  <option value="To Do" selected>
                    To Do
                  </option>
                  <option value="In Progress">In Progress</option>
                  <option value="Done">Done</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>

            <div className="form-field">
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type="text"
                  className="input-control"
                  id="createAcInput"
                  placeholder="Acceptance criteria (add item...)"
                  aria-label="Acceptance criteria"
                  style={{ flex: "1" }}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  id="addCreateAcBtn"
                >
                  Add
                </button>
              </div>
              <div
                className="ac-list"
                id="createAcList"
                style={{ marginTop: "6px" }}
              ></div>
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              data-close="createTicketBackdrop"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Ticket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
function TicketdetailDialog() {
  return (
    <div
      className="modal-backdrop"
      id="ticketDetailBackdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detailTicketTitle"
    >
      <div className="modal modal-lg" id="ticketDetailModal">
        <div className="modal-header">
          <div className="detail-header-left">
            <span
              className="ticket-id"
              id="detailTicketId"
              style={{ fontSize: "13px" }}
            >
              TK-001
            </span>
            <h2
              className="modal-title"
              id="detailTicketTitle"
              style={{ fontSize: "17px" }}
            >
              Ticket Title
            </h2>
            <span className="status-badge" id="detailStatusBadge">
              To Do
            </span>
            <span
              className="exec-pill"
              id="detailExecBadge"
              style={{ display: "none" }}
            ></span>
          </div>
          <div className="detail-header-actions">
            <button
              type="button"
              className="icon-action-btn icon-edit-btn"
              id="detailEditBtn"
              data-tooltip="Edit ticket"
              data-tooltip-pos="bottom"
              aria-label="Edit ticket"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                <path d="m15 5 4 4" />
              </svg>
            </button>
            <button
              type="button"
              className="icon-action-btn icon-delete-btn"
              id="detailDeleteBtn"
              data-tooltip="Delete ticket"
              data-tooltip-pos="bottom"
              aria-label="Delete ticket"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                <line x1="10" x2="10" y1="11" y2="17" />
                <line x1="14" x2="14" y1="11" y2="17" />
              </svg>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              id="detailMoreBtn"
              aria-haspopup="true"
              aria-expanded="false"
            >
              More ▾
            </button>
            <div className="dropdown-menu" id="detailMoreMenu">
              <button
                type="button"
                className="dropdown-item"
                id="detailAddBlockerMenuBtn"
              >
                Flag Blocker
              </button>
            </div>
            <button
              type="button"
              className="btn btn-subtle btn-sm"
              data-close="ticketDetailBackdrop"
              aria-label="Close"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="detail-split">
          <div className="detail-left-col">
            <div className="modal-body" id="detailViewBody">
              <div
                className="blocker-banner"
                id="detailBlockerBanner"
                style={{ display: "none" }}
              >
                <div>
                  <strong>Blocker:</strong> <span id="detailBlockerText"></span>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  id="resolveBlockerBtn"
                >
                  Resolve
                </button>
              </div>

              <div className="detail-meta-grid">
                <div className="meta-item">
                  <span className="meta-label">Status</span>
                  <select
                    className="select-control"
                    id="detailStatusSelect"
                    style={{ height: "28px", fontSize: "12px" }}
                  >
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Done">Done</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Batch</span>
                  <select
                    className="select-control"
                    id="detailBatchSelect"
                    style={{ height: "28px", fontSize: "12px" }}
                  ></select>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Type</span>
                  <span className="meta-value" id="detailTypeVal">
                    Feature
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Repository</span>
                  <span className="meta-value mono" id="detailRepoVal">
                    sean-pelillo/ticket
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">File Path</span>
                  <span className="meta-value mono" id="detailFilePathVal">
                    tickets/TK-001.md
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Updated</span>
                  <span className="meta-value" id="detailDatesVal">
                    2026-12-31
                  </span>
                </div>
              </div>

              <div className="detail-section">
                <h3 className="detail-section-title">Description</h3>
                <p
                  id="detailDescVal"
                  style={{
                    margin: "0",
                    fontSize: "13px",
                    color: "var(--text-body)",
                    whiteSpace: "pre-wrap",
                  }}
                ></p>
              </div>

              <div className="detail-section">
                <h3 className="detail-section-title">Acceptance Criteria</h3>
                <div className="ac-list" id="detailAcList"></div>
              </div>

              <div className="detail-section">
                <h3 className="detail-section-title">Progress Notes</h3>
                <p
                  id="detailNotesVal"
                  style={{
                    margin: "0",
                    fontSize: "13px",
                    color: "var(--text-muted)",
                    whiteSpace: "pre-wrap",
                  }}
                ></p>
              </div>

              <div className="detail-section" id="detailActivitySection">
                <h3 className="detail-section-title">Activity</h3>
                <div className="activity-list" id="detailActivityList"></div>
              </div>

              <section
                className="verify-section"
                id="detailVerifySection"
                style={{ display: "none" }}
                aria-labelledby="verifyHeading"
              >
                <div className="execute-header">
                  <h3
                    className="execute-title"
                    id="verifyHeading"
                    style={{ color: "var(--status-done-text)" }}
                  >
                    Verify Ticket
                  </h3>
                  <span className="status-badge status-done">
                    Awaiting Verification
                  </span>
                </div>
                <div className="verify-grid">
                  <div className="verify-stat">
                    <div className="meta-label">Acceptance</div>
                    <div className="meta-value" id="verifyAcStat">
                      0 / 0 met
                    </div>
                  </div>
                  <div className="verify-stat">
                    <div className="meta-label">Tests</div>
                    <div className="meta-value" id="verifyTestsStat">
                      Passing
                    </div>
                  </div>
                  <div className="verify-stat">
                    <div className="meta-label">Review / Blockers</div>
                    <div className="meta-value" id="verifyBlockerStat">
                      Ready · None
                    </div>
                  </div>
                </div>
                <label className="ac-check-label" style={{ fontSize: "13px" }}>
                  <input type="checkbox" id="verifyCommitCheck" />
                  <span>
                    Confirm implementation is verified and ready to commit
                  </span>
                </label>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "8px",
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    id="verifyReturnBtn"
                  >
                    Return to In Progress
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    id="verifyCloseBtn"
                    disabled
                  >
                    Close Ticket
                  </button>
                </div>
              </section>

              <div
                className="closed-summary"
                id="detailClosedSummary"
                style={{ display: "none" }}
              >
                <span>
                  <strong>Closed</strong> — Implementation verified and
                  committed.
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  id="reopenClosedBtn"
                >
                  Reopen
                </button>
              </div>

              <section
                className="execute-section"
                id="executeAgentSection"
                aria-labelledby="executeSectionHeading"
              >
                <div className="execute-header">
                  <h3 className="execute-title" id="executeSectionHeading">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#0052CC"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="4 17 10 11 4 5" />
                      <line x1="12" x2="20" y1="19" y2="19" />
                    </svg>
                    <span id="executeActionTitle">Start Task</span>
                  </h3>
                  <div
                    className="segmented-control"
                    role="group"
                    aria-label="Task Execution Mode"
                  >
                    <button
                      type="button"
                      className="segmented-btn active"
                      id="modeStartBtn"
                    >
                      Start Task
                    </button>
                    <button
                      type="button"
                      className="segmented-btn"
                      id="modeContinueBtn"
                    >
                      Continue Task
                    </button>
                  </div>
                </div>

                <div
                  id="executeBatchLockedBox"
                  className="info-banner"
                  style={{
                    display: "none",
                    background: "#FFEBE6",
                    borderColor: "#FFBDAD",
                    color: "#BF2600",
                  }}
                ></div>

                <div
                  id="executeNoAgentsBox"
                  className="info-banner"
                  style={{ display: "none" }}
                >
                  <span>No coding agents connected.</span>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    id="executeConnectAgentBtn"
                  >
                    Connect Agent
                  </button>
                </div>

                <div
                  id="executeControlsBox"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  <div className="form-field">
                    <label className="field-label" htmlFor="executeAgentSelect">
                      Coding Agent
                    </label>
                    <select
                      className="select-control"
                      id="executeAgentSelect"
                    ></select>
                  </div>

                  <div className="form-field">
                    <label
                      className="field-label"
                      htmlFor="executePromptTextarea"
                    >
                      Execution Prompt
                    </label>
                    <textarea
                      className="textarea-control prompt-textarea"
                      id="executePromptTextarea"
                    ></textarea>
                  </div>

                  <div
                    className="execute-actions"
                    style={{ justifyContent: "flex-end" }}
                  >
                    <button
                      type="button"
                      className="btn btn-secondary"
                      id="copyPromptBtn"
                    >
                      Copy Prompt
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      id="sendToAgentBtn"
                    >
                      Send to Agent
                    </button>
                  </div>
                </div>
              </section>
            </div>

            <div
              className="modal-body"
              id="detailEditBody"
              style={{ display: "none" }}
            >
              <div className="form-field">
                <input
                  type="text"
                  className="input-control"
                  id="editTitleInput"
                  placeholder="Ticket title *"
                  aria-label="Ticket title"
                />
              </div>
              <div className="form-field">
                <textarea
                  className="textarea-control"
                  id="editDescInput"
                  placeholder="Description *"
                  aria-label="Description"
                ></textarea>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                }}
              >
                <div className="form-field">
                  <label className="field-label" htmlFor="editTypeSelect">
                    Type
                  </label>
                  <select className="select-control" id="editTypeSelect">
                    <option value="Feature">Feature</option>
                    <option value="Bug">Bug</option>
                    <option value="Improvement">Improvement</option>
                    <option value="Technical Debt">Technical Debt</option>
                    <option value="Documentation">Documentation</option>
                  </select>
                </div>
                <div className="form-field">
                  <label className="field-label" htmlFor="editStatusSelect">
                    Status
                  </label>
                  <select className="select-control" id="editStatusSelect">
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Done">Done</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>
              <div className="form-field">
                <input
                  type="text"
                  className="input-control"
                  id="editBlockerInput"
                  placeholder="Blocker (leave blank if none)"
                  aria-label="Blocker"
                />
              </div>
              <div className="form-field">
                <textarea
                  className="textarea-control"
                  id="editNotesInput"
                  style={{ minHeight: "64px" }}
                  placeholder="Progress Notes"
                  aria-label="Progress Notes"
                ></textarea>
              </div>
              <div className="form-field">
                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    type="text"
                    className="input-control"
                    id="editAcInput"
                    placeholder="Acceptance Criteria (add item...)"
                    aria-label="Acceptance Criteria"
                    style={{ flex: "1" }}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary"
                    id="addEditAcBtn"
                  >
                    Add
                  </button>
                </div>
                <div
                  className="ac-list"
                  id="editAcList"
                  style={{ marginTop: "6px" }}
                ></div>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "8px",
                  marginTop: "8px",
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  id="cancelEditBtn"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  id="saveEditBtn"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>

          <aside
            className="ticket-assistant-pane"
            id="ticketAssistantPane"
            aria-label="Ticket AI Assistant"
          >
            <div className="assistant-header">
              <div className="assistant-title">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#0052CC"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 8V4H8" />
                  <rect width="16" height="12" x="4" y="8" rx="2" />
                  <path d="M2 14h2" />
                  <path d="M20 14h2" />
                  <path d="M15 13v2" />
                  <path d="M9 13v2" />
                </svg>
                <span id="ticketAssistantScopeLabel">AI Assistant</span>
              </div>
              <button
                type="button"
                className="btn btn-subtle btn-sm"
                id="closeTicketAssistantBtn"
                aria-label="Collapse AI Assistant"
              >
                ✕
              </button>
            </div>

            <div
              className="assistant-messages"
              id="ticketAssistantMessages"
            ></div>

            <div className="assistant-input-area">
              <form className="assistant-form" id="ticketAssistantForm">
                <input
                  type="text"
                  className="input-control"
                  id="ticketAssistantInput"
                  placeholder="Ask about this ticket..."
                  autoComplete="off"
                />
                <button type="submit" className="btn btn-primary">
                  Send
                </button>
              </form>
              <div className="assistant-footer">Powered by Groq</div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
function AgentsmodalDialog() {
  return (
    <div
      className="modal-backdrop"
      id="agentsModalBackdrop"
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
              Connect the coding agents you use htmlFor development.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            data-close="agentsModalBackdrop"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="modal-body" id="agentsListView">
          <div className="agent-list" id="agentListContainer"></div>
          <div style={{ paddingTop: "4px" }}>
            <button
              type="button"
              className="btn btn-secondary"
              id="addCustomAgentBtn"
              style={{ width: "100%" }}
            >
              + Add Custom Agent
            </button>
          </div>
        </div>

        <div
          className="modal-body"
          id="agentConfigView"
          style={{ display: "none" }}
        >
          <div
            className="info-banner info"
            id="agentTestResultBanner"
            style={{ display: "none" }}
          ></div>

          <div className="form-field">
            <input
              type="text"
              className="input-control"
              id="agentConfigName"
              placeholder="Agent name *"
              aria-label="Agent name"
            />
          </div>

          <div className="form-field">
            <label className="field-label" htmlFor="agentConfigMethod">
              Connection method
            </label>
            <select className="select-control" id="agentConfigMethod">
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

        <div className="modal-footer" id="agentsListFooter">
          <button
            type="button"
            className="btn btn-secondary"
            data-close="agentsModalBackdrop"
          >
            Done
          </button>
        </div>

        <div
          className="modal-footer"
          id="agentConfigFooter"
          style={{ display: "none" }}
        >
          <button
            type="button"
            className="btn btn-danger-outline"
            id="agentDisconnectBtn"
            style={{ marginRight: "auto", display: "none" }}
          >
            Disconnect
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            id="agentConfigCancelBtn"
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            id="agentTestConnBtn"
          >
            Test Connection
          </button>
          <button
            type="button"
            className="btn btn-primary"
            id="agentConnectSaveBtn"
          >
            Connect Agent
          </button>
        </div>
      </div>
    </div>
  );
}
function SettingsmodalDialog() {
  return (
    <div
      className="modal-backdrop"
      id="settingsModalBackdrop"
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
                Not connected
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                id="settingsChangeRepoBtn"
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
                defaultValue="tickets/"
                placeholder="Default ticket folder"
                aria-label="Default ticket folder"
              />
            </div>
            <div className="form-field">
              <select
                className="select-control"
                id="settingsDefaultAgentSelect"
                aria-label="Default coding agent"
              ></select>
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
            >
              Reopen setup
            </button>
          </div>
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            data-close="settingsModalBackdrop"
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            id="saveSettingsBtn"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
function ProjectdetailDialog() {
  return (
    <div
      className="modal-backdrop"
      id="projectDetailBackdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="projectDetailTitle"
    >
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title-wrap">
            <h2 className="modal-title" id="projectDetailTitle">
              ticket
            </h2>
            <p className="modal-subtitle" id="projectDetailRepoSubtitle">
              sean-pelillo/ticket
            </p>
          </div>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            data-close="projectDetailBackdrop"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <div className="modal-body">
          <div
            className="detail-meta-grid"
            style={{ gridTemplateColumns: "1fr 1fr" }}
          >
            <div className="meta-item">
              <span className="meta-label">Repository</span>
              <span className="meta-value" id="projDetailRepo">
                sean-pelillo/ticket
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Branch</span>
              <span className="meta-value" id="projDetailBranch">
                main
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Ticket Folder</span>
              <span className="meta-value" id="projDetailFolder">
                tickets/
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Last Synced</span>
              <span className="meta-value" id="projDetailSynced">
                Never
              </span>
            </div>
          </div>
          <div className="detail-section">
            <h3 className="detail-section-title">Tickets Summary</h3>
            <div
              id="projDetailStats"
              style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}
            ></div>
          </div>
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            data-close="projectDetailBackdrop"
          >
            Close
          </button>
          <button
            type="button"
            className="btn btn-primary"
            id="projDetailOpenBtn"
          >
            Open Project
          </button>
        </div>
      </div>
    </div>
  );
}
function ConnectprojectDialog() {
  return (
    <div
      className="modal-backdrop"
      id="connectProjectBackdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="connectProjectTitle"
    >
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title-wrap">
            <h2 className="modal-title" id="connectProjectTitle">
              Connect New Project
            </h2>
          </div>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            data-close="connectProjectBackdrop"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <form id="connectProjectForm" noValidate>
          <div className="modal-body">
            <div className="form-field">
              <input
                type="text"
                className="input-control"
                id="newProjRepoInput"
                placeholder="GitHub Repository * (e.g., owner/repo)"
                aria-label="GitHub Repository"
                required
              />
              <span className="field-error" id="newProjRepoError">
                Repository (owner/name) is required.
              </span>
            </div>
            <div className="form-row">
              <div className="form-field">
                <input
                  type="text"
                  className="input-control"
                  id="newProjBranchInput"
                  defaultValue="main"
                  placeholder="Branch"
                  aria-label="Branch"
                />
              </div>
              <div className="form-field">
                <input
                  type="text"
                  className="input-control"
                  id="newProjFolderInput"
                  defaultValue="tickets/"
                  placeholder="Ticket folder path"
                  aria-label="Ticket folder path"
                />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              data-close="connectProjectBackdrop"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Connect Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
function BatchmodalDialog() {
  return (
    <div
      className="modal-backdrop"
      id="batchModalBackdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="batchModalTitle"
    >
      <div className="modal modal-sm">
        <div className="modal-header">
          <div className="modal-title-wrap">
            <h2 className="modal-title" id="batchModalTitle">
              New Batch
            </h2>
            <span
              className="ticket-id"
              id="batchCodeBadge"
              style={{ display: "none", fontSize: "12px" }}
            >
              001
            </span>
          </div>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            data-close="batchModalBackdrop"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <form id="batchForm" noValidate>
          <div className="modal-body">
            <div className="form-field">
              <input
                type="text"
                className="input-control"
                id="batchNameInput"
                placeholder="Batch name *"
                aria-label="Batch name"
                required
              />
              <span className="field-error" id="batchNameError">
                Batch name is required.
              </span>
            </div>
            <div className="form-field">
              <textarea
                className="textarea-control"
                id="batchDescInput"
                style={{ minHeight: "76px" }}
                placeholder="Description (optional)"
                aria-label="Description"
              ></textarea>
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              data-close="batchModalBackdrop"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              id="batchSubmitBtn"
            >
              Create Batch
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
function AuthmodalDialog() {
  return (
    <div
      className="modal-backdrop"
      id="authModalBackdrop"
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
                Welcome
              </h2>
              <p className="auth-brand-sub" id="authBrandSub">
                ticketConfig is a modern task management tool, built htmlFor the
                ai era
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
                  Sign in to your account
                </h2>
                <p
                  className="auth-form-subtitle"
                  id="authModalSubtitle"
                  style={{ display: "none" }}
                ></p>
              </div>
              <button
                type="button"
                className="btn btn-subtle btn-sm"
                data-close="authModalBackdrop"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div
              id="authModalBody"
              style={{ display: "flex", flexDirection: "column", gap: "14px" }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}
function ConfirmmodalDialog() {
  return (
    <div
      className="modal-backdrop confirm-layer"
      id="confirmModalBackdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirmModalTitle"
    >
      <div className="modal modal-sm">
        <div className="modal-header">
          <h2
            className="modal-title"
            id="confirmModalTitle"
            style={{ fontSize: "16px" }}
          >
            Confirm Action
          </h2>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            data-close="confirmModalBackdrop"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <div className="modal-body">
          <p
            id="confirmModalMessage"
            style={{
              margin: "0",
              fontSize: "13px",
              color: "var(--text-body)",
              lineHeight: "1.5",
            }}
          ></p>
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            data-close="confirmModalBackdrop"
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            id="confirmActionBtn"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
function App() {
  return (
    <>
      <Header />
      <div className="workspace">
        <Tickets />
        <Backlog />
        <Projects />
        <Setup />
      </div>
      <Dock />
      <GithubmodalDialog />
      <CreateticketDialog />
      <TicketdetailDialog />
      <AgentsmodalDialog />
      <SettingsmodalDialog />
      <ProjectdetailDialog />
      <ConnectprojectDialog />
      <BatchmodalDialog />
      <AuthmodalDialog />
      <ConfirmmodalDialog />{" "}
      <div
        className="toast-container"
        id="toastContainer"
        aria-live="polite"
      ></div>
    </>
  );
}
const root = createRoot(document.getElementById("root")!);
flushSync(() => root.render(<App />));
start();
if (import.meta.hot) import.meta.hot.accept(() => location.reload());
