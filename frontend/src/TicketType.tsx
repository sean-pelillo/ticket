import { useEffect, useRef, useState } from "react";
import { useApp } from "./context";
import "./ticketType.css";

const types = [
  ["Feature", "Add a capability users don’t have yet."],
  ["Bug", "Fix behavior that differs from what’s expected."],
  ["Improvement", "Make an existing feature easier to use or more efficient."],
  [
    "Technical Debt",
    "Refactor code, update dependencies or improve maintainability.",
  ],
  ["Documentation", "Write or revise guides, examples or reference material."],
] as const;

export function TicketType({ id }: { id: string }) {
  const { f, patch } = useApp();
  const value = f[id] || "Feature";
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (!expanded) return;
    const body = trigger.current?.closest(".modal-body");
    const hide = () => menu.current?.hidePopover();
    body?.addEventListener("scroll", hide);
    window.addEventListener("resize", hide);
    return () => {
      body?.removeEventListener("scroll", hide);
      window.removeEventListener("resize", hide);
    };
  }, [expanded]);
  function show() {
    const el = menu.current!,
      rect = trigger.current!.getBoundingClientRect();
    el.style.width = rect.width + "px";
    el.style.left = rect.left + "px";

    const above =
      rect.top > window.innerHeight - rect.bottom &&
      rect.bottom + el.offsetHeight + 8 > window.innerHeight;
    el.style.top =
      (above ? rect.top - el.offsetHeight - 4 : rect.bottom + 4) + "px";
    const selected =
      el.querySelector<HTMLButtonElement>('[aria-checked="true"]') ||
      el.querySelector("button");
    selected?.focus({ preventScroll: true });
  }
  function dismiss() {
    menu.current?.hidePopover();
    trigger.current?.focus({ preventScroll: true });
  }
  return (
    <div className="form-field">
      <label className="field-label" htmlFor={id}>
        Ticket type
      </label>
      <button
        ref={trigger}
        id={id}
        type="button"
        className="select-control type-trigger"
        aria-haspopup="menu"
        aria-expanded={expanded}
        aria-controls={id + "Menu"}
        popoverTarget={id + "Menu"}
        onKeyDown={(e) => {
          if (["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            menu.current?.showPopover();
          }
        }}
      >
        {value}
      </button>
      <div
        id={id + "Menu"}
        ref={menu}
        popover="auto"
        role="menu"
        aria-label="Ticket type"
        className="type-menu"
        onToggle={(e) => {
          const open = e.currentTarget.matches(":popover-open");
          setExpanded(open);
          if (open) show();
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" || e.key === "Tab") {
            e.stopPropagation();
            if (e.key === "Escape") e.preventDefault();
            dismiss();
            return;
          }
          const buttons = Array.from(
            e.currentTarget.querySelectorAll("button"),
          );
          const index = buttons.indexOf(e.target as HTMLButtonElement);
          const next = (
            {
              ArrowDown: index + 1,
              ArrowUp: index - 1,
              Home: 0,
              End: buttons.length - 1,
            } as Record<string, number>
          )[e.key];
          if (next !== undefined) {
            e.preventDefault();
            buttons[(next + buttons.length) % buttons.length].focus();
          }
        }}
      >
        {types.map(([name]) => (
          <button
            type="button"
            tabIndex={-1}
            role="menuitemradio"
            aria-checked={name === value}
            key={name}
            onClick={() => {
              patch({ fields: { ...f, [id]: name } });
              dismiss();
            }}
          >
            {name}
            {name === value && (
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 16 16"
              >
                <path
                  d="m3 8 3 3 7-7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
export function TypeLegend() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className="btn btn-subtle type-legend-btn"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        Type legend
      </button>
      <dialog
        ref={dialog}
        className="type-legend"
        aria-label="Ticket type legend"
        onKeyDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="modal-header">
          <h2 className="modal-title">Ticket types</h2>
          <button
            type="button"
            aria-label="Close legend"
            className="btn btn-subtle"
            onClick={() => dialog.current?.close()}
          >
            ✕
          </button>
        </div>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {types.map(([name, description]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </dialog>
    </>
  );
}
