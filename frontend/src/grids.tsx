import { Fragment } from "react";
type Ticket = {
  id: string;
  title: string;
  status: string;
  description: string;
  updated: string;
  blocker?: string;
  execution?: { state: string };
};
function TicketCard({
  ticket: t,
  placed,
}: {
  ticket: Ticket;
  placed: boolean;
}) {
  const agent = t.execution?.state;
  return (
    <div
      className="ticket-card"
      data-ticket-id={t.id}
      draggable
      role="button"
      tabIndex={0}
    >
      <div
        className="ticket-card-top"
        style={{ alignItems: "flex-start", gap: 8 }}
      >
        <h2 className="ticket-title" style={{ margin: 0, flex: 1 }}>
          <span className="ticket-id" style={{ marginRight: 4 }}>
            {t.id}
          </span>
          <span
            style={{
              color: "var(--text-subtle)",
              fontWeight: 400,
              marginRight: 4,
            }}
          >
            |
          </span>
          {t.title}
        </h2>
        {placed && (
          <span className="drop-placement-badge" data-drop-badge={t.id}>
            <span className="drop-spinner" />
          </span>
        )}
      </div>
      <p className="ticket-desc">{t.description}</p>
      <div className="ticket-card-footer">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            flexWrap: "wrap",
          }}
        >
          {t.blocker && (
            <span className="blocker-pill" title={t.blocker}>
              Blocked
            </span>
          )}
          {agent && agent !== "Idle" && t.status !== "Closed" && (
            <span className={"exec-pill exec-" + agent.toLowerCase()}>
              Agent: {agent}
            </span>
          )}
        </div>
        <span className="ticket-updated">{t.updated}</span>
      </div>
    </div>
  );
}
export function Board({
  revision,
  list,
  dropped,
  search,
  batch,
  clear,
  backlog,
}: {
  revision: number;
  list: Ticket[];
  dropped: string | null;
  search: boolean;
  batch: string | null;
  clear: () => void;
  backlog: () => void;
}) {
  if (!list.length)
    return (
      <div className="empty-state">
        <p
          style={{
            margin: "0 0 10px",
            fontWeight: 600,
            color: "var(--text-primary)",
          }}
        >
          {search
            ? "No tickets match your search"
            : batch
              ? "No tickets in " + batch + " yet"
              : "No tickets yet"}
        </p>
        {(search || batch) && (
          <button
            className="btn btn-secondary btn-sm"
            onClick={search ? clear : backlog}
          >
            {search ? "Clear search" : "Assign from Backlog"}
          </button>
        )}
      </div>
    );
  return (
    <Fragment key={revision}>
      {["To Do", "In Progress", "Done", "Closed"].map((status) => {
        const cards = list.filter((t) => t.status === status);
        return (
          <section
            key={status}
            className="board-column"
            data-status-col={status}
            aria-label={status}
          >
            <div className="board-column-header">
              <span className="board-column-title">{status}</span>
              <span className="board-column-count">{cards.length}</span>
            </div>
            <div className="board-column-cards">
              {cards.length ? (
                cards.map((t) => (
                  <TicketCard key={t.id} ticket={t} placed={t.id === dropped} />
                ))
              ) : (
                <div className="board-column-empty">No tickets</div>
              )}
            </div>
          </section>
        );
      })}
    </Fragment>
  );
}
type Project = {
  id: string;
  name: string;
  repo: string;
  branch: string;
  folder: string;
  tickets: Ticket[];
};
export function ProjectsGrid({
  items,
  current,
  detail,
  open,
  connect,
}: {
  items: Project[];
  current: string;
  detail: (id: string) => void;
  open: (id: string) => void;
  connect: () => void;
}) {
  return (
    <>
      {items.map((p) => (
        <div
          key={p.id}
          className={"project-card " + (p.id === current ? "is-current" : "")}
          data-project-id={p.id}
          role="button"
          tabIndex={0}
          onClick={() => detail(p.id)}
          onKeyDown={(e) => {
            if (
              e.target === e.currentTarget &&
              ["Enter", " "].includes(e.key)
            ) {
              e.preventDefault();
              detail(p.id);
            }
          }}
        >
          <div className="project-card-header">
            <div>
              <h2 className="project-card-title">{p.name}</h2>
              <div className="project-card-repo">{p.repo}</div>
            </div>
            {p.id === current && (
              <span className="status-badge status-progress">Active</span>
            )}
          </div>
          <div className="project-card-meta">
            <span>Branch: {p.branch}</span>
            <span>Folder: {p.folder}</span>
          </div>
          <div className="project-card-footer">
            <span style={{ fontSize: 12, color: "var(--text-subtle)" }}>
              {p.tickets.length} {p.tickets.length === 1 ? "ticket" : "tickets"}{" "}
              · {p.tickets.filter((t) => t.status === "In Progress").length} in
              progress
            </span>
            <button
              className="btn btn-primary btn-sm"
              data-open-project={p.id}
              onClick={(e) => {
                e.stopPropagation();
                open(p.id);
              }}
            >
              Open Project
            </button>
          </div>
        </div>
      ))}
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
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>
        <span>Connect New Project</span>
      </button>
    </>
  );
}
