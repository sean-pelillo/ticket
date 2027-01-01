import { useRef } from "react";
import { Select } from "./Select";
import { useApp } from "./context";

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

const typeOptions = types.map(([name]) => ({ value: name, label: name }));

export function TicketType({ id }: { id: string }) {
  const { f, patch } = useApp();
  return (
    <div className="form-field">
      <label className="field-label" htmlFor={id}>
        Ticket type
      </label>
      <Select
        id={id}
        value={f[id] || "Feature"}
        options={typeOptions}
        onChange={(value) => patch({ fields: { ...f, [id]: value } })}
      />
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
