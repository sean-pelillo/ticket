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
function Shell() {
  const { notify, s } = useApp();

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
      {s.dialogs.map((id) => {
        switch (id) {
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
