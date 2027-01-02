import { useSyncExternalStore } from "react";
import { Board, ProjectsGrid } from "./grids";
import { useApp } from "./context";
import { BatchOptions, Rows, Batches } from "./controls";
export function Header() {
  const { s, open, g, go, connected } = useApp();

  return (
    <header className="app-header">
      <div className="header-left">
        <a
          href="#dashboard"
          className="brand"
          id="brandLink"
          onClick={(e) => {
            e.preventDefault();
            go("tickets");
          }}
          data-tooltip="ticketConfig Home"
          data-tooltip-pos="bottom"
          aria-label="ticketConfig Home"
        >
          <svg
            className="ticket-mark"
            aria-hidden="true"
            width="26"
            height="26"
            viewBox="0 0 26 26"
            fill="none"
          >
            <path
              fill="currentColor"
              d="M2 6a2 2 0 0 1 2-2h18a2 2 0 0 1 2 2v4a3 3 0 1 0 0 6v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a3 3 0 1 0 0-6Z"
            />
            <path
              d="m8 13 3 3 7-7"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="brand-wordmark">
            <strong>ticket</strong>
            <span>Config</span>
          </span>
        </a>

        <nav className="header-nav" aria-label="Primary navigation">
          <button
            type="button"
            className={
              "nav-item " + (s.activeView === "tickets" ? "active" : "")
            }
            id="navDashboardBtn"
            onClick={() => go("tickets")}
            aria-current={s.activeView === "tickets" ? "page" : undefined}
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
            className={
              "nav-item " + (s.activeView === "backlog" ? "active" : "")
            }
            id="navBacklogBtn"
            onClick={() => go("backlog")}
            aria-current={s.activeView === "backlog" ? "page" : undefined}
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
            className={
              "nav-item " + (s.activeView === "projects" ? "active" : "")
            }
            id="navProjectsBtn"
            onClick={() => go("projects")}
            aria-current={s.activeView === "projects" ? "page" : undefined}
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
        <a
          className="connection-guide"
          href="/connection-guide.html"
          aria-label="Connection Guide"
          title="Connection Guide"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14" />
          </svg>
          <span>Connection Guide</span>
        </a>
        <button
          type="button"
          className="header-btn"
          id="openAgentsBtn"
          aria-label="Connect AI"
          onClick={() => {
            open("agentsModalBackdrop", { agentConfig: false });
          }}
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
          className={"header-btn " + (g.connected ? "connected-repo-pill" : "")}
          id="headerGithubBtn"
          aria-label={g.connected ? g.repo : "Connect GitHub"}
          onClick={() => open("githubModalBackdrop")}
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
          <span id="headerGithubLabel">
            {g.connected ? g.repo + " (" + g.branch + ")" : "Connect GitHub"}
          </span>
        </button>

        <button
          type="button"
          className="header-icon-btn"
          id="openSettingsBtn"
          onClick={() => {
            open("settingsModalBackdrop", { fields: {} });
          }}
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
          className={
            "header-icon-btn header-profile-btn " +
            (connected ? "is-signed-in" : "")
          }
          id="headerProfileBtn"
          onClick={() => open("authModalBackdrop", { signup: false })}
          data-tooltip={connected ? s.account.name : "Sign in / Account"}
          aria-label="Account"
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
export function Tickets() {
  const {
    list,
    project,
    batch,

    s,
    detail,
    scope,
    sync,

    label,

    create,
    patch,
    editTicket,

    g,
    go,
  } = useApp();

  return (
    <main
      className="dashboard-main"
      id="ticketsView"
      style={{ display: s.activeView === "tickets" ? "block" : "none" }}
    >
      <div className="dashboard-header">
        <div className="dashboard-title-group">
          <h1 className="page-title" id="dashboardProjectTitle">
            {project?.name || "No project"}
          </h1>
          <span
            className="sync-timestamp"
            id="lastSyncedLabel"
            style={{ marginLeft: "0" }}
          >
            {"Last synced: " + (g.lastSynced || "Never")}
          </span>
        </div>

        <div className="dashboard-actions">
          <button
            type="button"
            className="btn btn-secondary"
            id="syncBtn"
            onClick={() => sync(undefined)}
            disabled={s.syncing}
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
            <span id="syncBtnLabel">{s.syncing ? "Syncing…" : "Sync"}</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            id="newTicketBtn"
            onClick={() => {
              create();
            }}
            data-tooltip="Create a new ticket"
          >
            + New Ticket
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div
          className={"search-wrap " + (s.searchOpen ? "expanded" : "")}
          id="dashboardSearchWrap"
          onClick={(e) => {
            patch({ searchOpen: true });
            e.currentTarget.querySelector("input")!.focus();
          }}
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
            value={s.filters.search}
            onChange={(e) => patch({ filters: { search: e.target.value } })}
            onBlur={() => {
              if (!s.filters.search) patch({ searchOpen: false });
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") e.currentTarget.blur();
            }}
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
              aria-expanded={s.menu === "batch"}
              onClick={() =>
                patch({
                  menu: s.menu === "batch" ? "" : "batch",
                  batchOpen: false,
                  batchSearchQuery: "",
                })
              }
              aria-haspopup="listbox"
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
                {batch
                  ? label(batch)
                  : s.selectedBatchId === "all"
                    ? "All Tickets"
                    : "Unbatched"}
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
              className={
                "batch-selector-popover " + (s.menu === "batch" ? "open" : "")
              }
              id="batchSelectorPopover"
              role="listbox"
              aria-label="Select batch"
            >
              <div
                className={
                  "search-wrap search-wrap-compact " +
                  (s.batchOpen ? "expanded" : "")
                }
                id="batchSearchWrap"
                onClick={(e) => {
                  patch({ batchOpen: true });
                  e.currentTarget.querySelector("input")!.focus();
                }}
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
                  value={s.batchSearchQuery}
                  onChange={(e) => patch({ batchSearchQuery: e.target.value })}
                  onBlur={() => {
                    if (!s.batchSearchQuery) patch({ batchOpen: false });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") e.currentTarget.blur();
                  }}
                  placeholder="Search batches..."
                  aria-label="Search batches"
                />
              </div>
              <div className="batch-options-list" id="batchOptionsList">
                <BatchOptions />
              </div>
            </div>
          </div>
        </div>

        <div className="toolbar-right">
          <span className="ticket-count-label" id="ticketCountLabel">
            {list.length + (list.length === 1 ? " ticket" : " tickets")}
          </span>
          <div className="batch-progress-row" id="batchProgressWrap">
            <div className="batch-progress-track">
              <div
                className="batch-progress-fill"
                id="batchProgressFill"
                style={{
                  width:
                    (100 * scope.filter((x) => x.status === "Closed").length) /
                      (scope.length || 1) +
                    "%",
                }}
              ></div>
            </div>
            <span className="batch-progress-text" id="batchProgressText">
              {scope.filter((x) => x.status === "Closed").length +
                " / " +
                scope.length +
                " closed"}
            </span>
          </div>
        </div>
      </div>

      <div className="board-columns" id="ticketGrid">
        <Board
          list={list}

          batch={label(batch)}
          search={!!s.filters.search}
          clear={() => patch({ filters: { search: "" }, searchOpen: false })}
          backlog={() => go("backlog")}
          detail={detail}
          move={(ticket, status, index) =>
            editTicket(ticket, { status }, "Moved to " + status, index)
          }
        />
      </div>
    </main>
  );
}
export function Backlog() {
  const {
    s,

    unbatched,

    patch,
    batchForm,
    create,

    batches,
  } = useApp();

  return (
    <main
      className="dashboard-main"
      id="backlogView"
      style={{ display: s.activeView === "backlog" ? "block" : "none" }}
    >
      <div className="dashboard-header">
        <div className="dashboard-title-group">
          <h1 className="page-title">Backlog</h1>
          <span
            className="sync-timestamp"
            id="backlogSummaryLabel"
            style={{ marginLeft: "0" }}
          >
            {batches.length +
              (batches.length === 1 ? " batch" : " batches") +
              " · " +
              unbatched.length +
              " unbatched"}
          </span>
        </div>

        <div className="dashboard-actions">
          <button
            type="button"
            className="btn btn-secondary"
            id="backlogNewTicketBtn"
            onClick={() => {
              create();
            }}
          >
            + New Ticket
          </button>
          <button
            type="button"
            className="btn btn-primary"
            id="newBatchBtn"
            onClick={() => {
              batchForm();
            }}
          >
            + New Batch
          </button>
        </div>
      </div>

      <div className="backlog-batches-list" id="backlogBatchesList">
        <Batches />
      </div>

      <section
        className={
          "unbatched-section " +
          ((s.unbatchedCollapsed ? "collapsed " : "") +
            (s.menu.startsWith("move") ? "menu-open" : ""))
        }
        id="unbatchedSection"
        aria-label="Unbatched Tickets"
      >
        <div
          className="unbatched-header"
          id="unbatchedHeader"
          aria-expanded={!s.unbatchedCollapsed}
          onClick={() => patch({ unbatchedCollapsed: !s.unbatchedCollapsed })}
          onKeyDown={(e) => {
            if (["Enter", " "].includes(e.key)) {
              e.preventDefault();
              e.currentTarget.click();
            }
          }}
          role="button"
          tabIndex={0}
        >
          <div className="unbatched-title-row">
            <h2 className="unbatched-title">Unbatched Tickets</h2>
            <span className="batch-card-count" id="unbatchedCount">
              {unbatched.length}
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
        <div className="unbatched-list" id="unbatchedList">
          <Rows items={unbatched} />
        </div>
      </section>
    </main>
  );
}
const desktop = window.matchMedia("(min-width: 1024px)");
function watchDesktop(change: () => void) {
  desktop.addEventListener("change", change);
  return () => desktop.removeEventListener("change", change);
}
export function Projects() {
  const wide = useSyncExternalStore(watchDesktop, () => desktop.matches);

  const { switchProject, s, project, open } = useApp();
  const connect = () => open("connectProjectBackdrop", { fields: {} });

  return (
    <main
      className="dashboard-main"
      id="projectsView"
      style={{ display: s.activeView === "projects" ? "block" : "none" }}
    >
      <div className="dashboard-header">
        <div className="dashboard-title-group">
          <h1 className="page-title">Projects</h1>
          <span
            className="sync-timestamp"
            id="projectsCountLabel"
            style={{ marginLeft: "0" }}
          >
            {!wide
              ? s.projects.length + " connected repositories"
              : s.projects.length === 1
                ? "1 project"
                : s.projects.length + " projects"}
          </span>
        </div>
        {wide && (
          <button
            id="connectNewProjectCardBtn"
            className="btn btn-primary"
            onClick={connect}
          >
            + Connect New Project
          </button>
        )}
      </div>
      {wide && !s.projects.length && (
        <p className="empty-state">
          Connect a GitHub repository to start tracking tickets.
        </p>
      )}
      <div className="projects-grid" id="projectsGrid">
        <ProjectsGrid
          items={s.projects}
          current={project?.id || ""}
          open={switchProject}
          detail={(projectId) => open("projectDetailBackdrop", { projectId })}
        />
        {!wide && (
          <button
            className="project-card-connect"
            id="connectNewProjectCardBtn"
            onClick={connect}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            Connect New Project
          </button>
        )}
      </div>
    </main>
  );
}
