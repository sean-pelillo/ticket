import type { Ticket, Project } from "./types";
import { useState } from "react";

function TicketCard({
  ticket: t,
  placed,
  detail,
}: {
  ticket: Ticket;
  placed: boolean;
  detail: (id: string) => void;
}) {
  const agent = t.execution?.state;
  return (
    <div
      className="ticket-card"
      data-ticket-id={t.id}
      onClick={() => detail(t.id)}
      onKeyDown={(e) => {
        if (["Enter", " "].includes(e.key)) {
          e.preventDefault();
          detail(t.id);
        }
      }}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", t.id);
        e.dataTransfer.effectAllowed = "move";
      }}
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
  detail,
  move,
  list,
  dropped,
  search,
  batch,
  clear,
  backlog,
}: {
  detail: (id: string) => void;
  move: (t: Ticket, status: string, index: number) => void;
  list: Ticket[];
  dropped: string | null;
  search: boolean;
  batch: string | null;
  clear: () => void;
  backlog: () => void;
}) {
  const [target, setTarget] = useState<{
    status: string;
    index: number;
  } | null>(null);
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
    <div style={{ display: "contents" }} onDragEnd={() => setTarget(null)}>
      {["To Do", "In Progress", "Done", "Closed"].map((status) => {
        const cards = list.filter((t) => t.status === status);
        return (
          <section
            key={status}
            className={
              "board-column " + (target?.status === status ? "drag-over" : "")
            }
            onDragOver={(e) => {
              e.preventDefault();
              const index = Array.from(
                e.currentTarget.querySelectorAll(".ticket-card"),
              ).filter((el) => {
                const rect = el.getBoundingClientRect();
                return e.clientY > rect.top + rect.height / 2;
              }).length;
              setTarget({ status, index });
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node))
                setTarget(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              const t = list.find(
                (x) => x.id === e.dataTransfer.getData("text/plain"),
              );
              setTarget(null);
              if (t) {
                const from = cards.indexOf(t);
                const index = target?.index ?? cards.length;
                move(t, status, index - Number(from >= 0 && from < index));
              }
            }}
            data-status-col={status}
            aria-label={status}
          >
            <div className="board-column-header">
              <span className="board-column-title">{status}</span>
              <span className="board-column-count">{cards.length}</span>
            </div>
            <div className="board-column-cards">
              {cards.length ? (
                cards.map((t, i) => (
                  <div key={t.id} style={{ display: "contents" }}>
                    {target?.status === status && target.index === i && (
                      <div className="drop-indicator-line" />
                    )}
                    <TicketCard
                      detail={detail}
                      ticket={t}
                      placed={t.id === dropped}
                    />
                  </div>
                ))
              ) : (
                <div className="board-column-empty">No tickets</div>
              )}
              {target?.status === status && target.index === cards.length && (
                <div className="drop-indicator-line" />
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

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
