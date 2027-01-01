import { SyncDialog } from "./SyncDialog";
import { createRoot } from "react-dom/client";
import { useWorkspace } from "./useWorkspace";
import { Workspace, useApp } from "./context";
import { Header, Tickets, Backlog, Projects } from "./pages";
import { Setup, Dock } from "./assistant";
import {
  GitHubDialog,
  AgentsDialog,
  SettingsDialog,
  AuthDialog,
} from "./connections";
import {
  ProjectDetailDialog,
  ConnectProjectDialog,
  BatchDialog,
  ConfirmDialog,
} from "./projectDialogs";
import { CreateTicketDialog, TicketDetailDialog } from "./ticketDialogs";
import "./prototype.css";
import "./desktop.css";
function Shell() {
  const { notify, s, project, retry, signOut } = useApp();
  if (!s.authReady || s.loading)
    return (
      <main className="dashboard-main" id="appLoading">
        <div className="modal-body" role="status">
          Loading workspace…
        </div>
      </main>
    );
  if (s.backendError && !s.projects.length)
    return (
      <main className="dashboard-main" id="appError">
        <div className="info-banner" role="alert">
          <span>{s.backendError}</span>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={retry}>
              Retry
            </button>
            {s.account.loggedIn && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => void signOut()}
              >
                Sign out
              </button>
            )}
          </div>
        </div>
      </main>
    );
  const gateOpen =
    !s.account.loggedIn &&
    !s.authDismissed &&
    !s.dialogs.includes("authModalBackdrop");

  return (
    <>
      <Header />
      <div
        className="workspace"
        data-rail={
          s.step
            ? undefined
            : s.aiFloatingOpen
              ? "assistant"
              : !s.onboarding.collapsed && !s.onboarding.dismissed
                ? "guide"
                : undefined
        }
      >
        {project && (
          <>
            <Tickets />
            <Backlog />
          </>
        )}
        <Projects />
        <Setup />
      </div>
      <Dock />
      {s.dialogs.map((id) => {
        switch (id) {
          case "syncDialog":
            return <SyncDialog key={id} />;
          case "githubModalBackdrop":
            return <GitHubDialog key={id} />;
          case "createTicketBackdrop":
            return <CreateTicketDialog key={id} />;
          case "ticketDetailBackdrop":
            return <TicketDetailDialog key={id} />;
          case "agentsModalBackdrop":
            return <AgentsDialog key={id} />;
          case "settingsModalBackdrop":
            return <SettingsDialog key={id} />;
          case "projectDetailBackdrop":
            return <ProjectDetailDialog key={id} />;
          case "connectProjectBackdrop":
            return <ConnectProjectDialog key={id} />;
          case "batchModalBackdrop":
            return <BatchDialog key={id} />;
          case "authModalBackdrop":
            return <AuthDialog key={id} />;
          case "confirmModalBackdrop":
            return <ConfirmDialog key={id} />;
          default:
            return null;
        }
      })}
      {gateOpen && <AuthDialog gate key="signin" />}
      {s.passwordRecovery && !s.dialogs.includes("authModalBackdrop") && (
        <AuthDialog key="recovery" />
      )}
      <div className="toast-container" id="toastContainer" aria-live="polite">
        {s.notice && (
          <div role="status" className="toast show">
            {s.notice}
            <button
              aria-label="Dismiss notification"
              className="toast-close"
              onClick={() => notify("")}
            >
              ×
            </button>
          </div>
        )}
      </div>
    </>
  );
}
function App() {
  const workspace = useWorkspace();
  return (
    <Workspace.Provider value={workspace}>
      <Shell />
    </Workspace.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
