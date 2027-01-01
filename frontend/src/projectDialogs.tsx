import { useApp } from "./context";
export function ProjectDetailDialog() {
  const {
    switchProject,
    s,

    close,

    selected,
    statusClass,
  } = useApp();
  if (!selected) return null;

  return (
    <div
      className={
        "modal-backdrop " +
        (s.dialogs.includes("projectDetailBackdrop") ? "open" : "")
      }
      id="projectDetailBackdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="projectDetailTitle"
    >
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title-wrap">
            <h2 className="modal-title" id="projectDetailTitle">
              {selected.name}
            </h2>
            <p className="modal-subtitle" id="projectDetailRepoSubtitle">
              {selected.repo}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            onClick={close}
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
                {selected.repo}
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Branch</span>
              <span className="meta-value" id="projDetailBranch">
                {selected.branch}
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Ticket Folder</span>
              <span className="meta-value" id="projDetailFolder">
                {selected.folder}
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Last Synced</span>
              <span className="meta-value" id="projDetailSynced">
                {selected.lastSynced || "Never"}
              </span>
            </div>
          </div>
          <div className="detail-section">
            <h3 className="detail-section-title">Tickets Summary</h3>
            <div
              id="projDetailStats"
              style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}
            >
              {["To Do", "In Progress", "Done", "Closed"].map((status) => (
                <span
                  key={status}
                  className={"status-badge " + statusClass(status)}
                >
                  {status}{" "}
                  {selected.tickets.filter((x) => x.status === status).length}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={close}
            data-close="projectDetailBackdrop"
          >
            Close
          </button>
          <button
            type="button"
            className="btn btn-primary"
            id="projDetailOpenBtn"
            onClick={() => {
              switchProject(selected.id);
            }}
          >
            Open Project
          </button>
        </div>
      </div>
    </div>
  );
}
export function ConnectProjectDialog() {
  const { s, close, field, connectProject } = useApp();

  return (
    <div
      className={
        "modal-backdrop " +
        (s.dialogs.includes("connectProjectBackdrop") ? "open" : "")
      }
      id="connectProjectBackdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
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
            onClick={close}
            data-close="connectProjectBackdrop"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <form
          id="connectProjectForm"
          onSubmit={(e) => {
            e.preventDefault();
            connectProject();
          }}
          noValidate
        >
          <div className="modal-body">
            <div className="form-field">
              <input
                type="text"
                className="input-control"
                id="newProjRepoInput"
                {...field("newProjRepoInput")}
                placeholder="GitHub Repository * (e.g., owner/repo)"
                aria-label="GitHub Repository"
                required
              />
              <span
                className={
                  "field-error " + (s.error === "repo" ? "visible" : "")
                }
                id="newProjRepoError"
                role="alert"
              >
                Repository (owner/name) is required.
              </span>
            </div>
            <div className="form-row">
              <div className="form-field">
                <input
                  type="text"
                  className="input-control"
                  id="newProjBranchInput"
                  {...field("newProjBranchInput", "main")}

                  placeholder="Branch"
                  aria-label="Branch"
                />
              </div>
              <div className="form-field">
                <input
                  type="text"
                  className="input-control"
                  id="newProjFolderInput"
                  {...field("newProjFolderInput", "tickets/")}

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
              onClick={close}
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
export function BatchDialog() {
  const {
    s,

    close,
    code,

    field,

    batches,
    saveBatch,
  } = useApp();

  return (
    <div
      className={
        "modal-backdrop " +
        (s.dialogs.includes("batchModalBackdrop") ? "open" : "")
      }
      id="batchModalBackdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="batchModalTitle"
    >
      <div className="modal modal-sm">
        <div className="modal-header">
          <div className="modal-title-wrap">
            <h2 className="modal-title" id="batchModalTitle">
              {s.batchId ? "Edit Batch" : "New Batch"}
            </h2>
            <span
              className="ticket-id"
              id="batchCodeBadge"
              style={{ fontSize: "12px" }}
            >
              {batches.find((b) => b.id === s.batchId)?.code || code}
            </span>
          </div>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            onClick={close}
            data-close="batchModalBackdrop"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <form
          id="batchForm"
          onSubmit={(e) => {
            e.preventDefault();
            saveBatch();
          }}
          noValidate
        >
          <div className="modal-body">
            <div className="form-field">
              <input
                type="text"
                className="input-control"
                id="batchNameInput"
                {...field("batchNameInput")}
                placeholder="Batch name *"
                aria-label="Batch name"
                required
              />
              <span
                className={
                  "field-error " + (s.error === "batch" ? "visible" : "")
                }
                id="batchNameError"
                role="alert"
              >
                Batch name is required.
              </span>
            </div>
            <div className="form-field">
              <textarea
                className="textarea-control"
                id="batchDescInput"
                {...field("batchDescInput")}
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
              onClick={close}
              data-close="batchModalBackdrop"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              id="batchSubmitBtn"
            >
              {s.batchId ? "Save Changes" : "Create Batch"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
export function ConfirmDialog() {
  const { s, close, confirm } = useApp();

  return (
    <div
      className={
        "modal-backdrop confirm-layer " +
        (s.dialogs.includes("confirmModalBackdrop") ? "open" : "")
      }
      id="confirmModalBackdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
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
            {"Delete " + s.confirm?.kind + "?"}
          </h2>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            onClick={close}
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
          >
            {s.confirm?.kind === "batch"
              ? "Tickets will move to Unbatched. Delete this batch?"
              : "Delete this ticket permanently?"}
          </p>
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={close}
            data-close="confirmModalBackdrop"
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            id="confirmActionBtn"
            onClick={() => {
              confirm();
            }}
          >
            {"Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
