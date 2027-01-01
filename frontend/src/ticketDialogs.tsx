import { TicketType, TypeLegend } from "./TicketType";
import { useApp } from "./context";
import { Criteria, Checks, Messages } from "./controls";
export function CreateTicketDialog() {
  const {
    saveTicket,
    batches,
    label,
    s,

    close,

    addCriterion,
    project,

    field,
  } = useApp();
  const nextTicketNum = project?.nextTicketNum ?? 1;

  return (
    <div
      className={
        "modal-backdrop " +
        (s.dialogs.includes("createTicketBackdrop") ? "open" : "")
      }
      id="createTicketBackdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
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
              Next ticket:{" "}
              <span
                id="newTicketPreviewId"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {String(nextTicketNum).padStart(5, "0")}
              </span>
            </p>
          </div>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            onClick={close}
            data-close="createTicketBackdrop"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <form
          id="createTicketForm"
          onSubmit={(e) => {
            e.preventDefault();
            saveTicket(false);
          }}
          noValidate
        >
          <div className="modal-body">
            <div className="form-field">
              <label
                className="field-label desktop-field"
                htmlFor="createTitleInput"
              >
                Ticket title *
              </label>
              <input
                type="text"
                className="input-control"
                id="createTitleInput"
                {...field("createTitleInput")}
                placeholder="Ticket title *"
                aria-label="Ticket title"
                required
              />
              <span
                className={
                  "field-error " + (s.error === "Title" ? "visible" : "")
                }
                id="createTitleError"
                role="alert"
              >
                Ticket title is required.
              </span>
            </div>

            <div className="form-field">
              <label
                className="field-label desktop-field"
                htmlFor="createDescInput"
              >
                Description *
              </label>
              <textarea
                className="textarea-control"
                id="createDescInput"
                {...field("createDescInput")}
                placeholder="Description *"
                aria-label="Description"
                required
              ></textarea>
              <span
                className={
                  "field-error " + (s.error === "Desc" ? "visible" : "")
                }
                id="createDescError"
                role="alert"
              >
                Description is required.
              </span>
            </div>

            <div className="form-field">
              <label className="field-label" htmlFor="createBatchSelect">
                Batch
              </label>
              <select
                className="select-control"
                id="createBatchSelect"
                {...field("createBatchSelect")}
              >
                <option value="">Unassigned</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {label(b)}
                  </option>
                ))}
              </select>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
              }}
            >
              <TicketType id="createTypeSelect" />
              <div className="form-field">
                <label className="field-label" htmlFor="createStatusSelect">
                  Status
                </label>
                <select
                  className="select-control"
                  id="createStatusSelect"
                  {...field("createStatusSelect", "To Do")}
                >
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Done">Done</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>

            <div className="form-field">
              <label
                className="field-label desktop-field"
                htmlFor="createAcInput"
              >
                Acceptance criteria
              </label>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type="text"
                  className="input-control"
                  id="createAcInput"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCriterion("createAcInput");
                    }
                  }}
                  {...field("createAcInput")}
                  placeholder="Acceptance criteria (add item...)"
                  aria-label="Acceptance criteria"
                  style={{ flex: "1" }}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  id="addCreateAcBtn"
                  onClick={() => {
                    addCriterion("createAcInput");
                  }}
                >
                  Add
                </button>
              </div>
              <div
                className="ac-list"
                id="createAcList"
                style={{ marginTop: "6px" }}
              >
                <Criteria />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <TypeLegend />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={close}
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
export function TicketDetailDialog() {
  const {
    agents,

    remove,

    saveTicket,
    s,
    addCriterion,
    startEdit,

    batches,
    label,
    close,
    copy,
    field,
    send,
    patch,
    editTicket,
    prompt,
    assign,
    open,
    g,
    mode,
    statusClass,
    t,
    run,
  } = useApp();
  if (!t) return null;
  return (
    <div
      className={
        "modal-backdrop " +
        (s.dialogs.includes("ticketDetailBackdrop") ? "open" : "")
      }
      id="ticketDetailBackdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detailTicketTitle"
    >
      <div
        className={"modal modal-lg " + (s.assistant ? "with-assistant" : "")}
        id="ticketDetailModal"
      >
        <div className="modal-header">
          <div className="detail-header-left">
            <span
              className="ticket-id"
              id="detailTicketId"
              style={{ fontSize: "13px" }}
            >
              {t.id + " |"}
            </span>
            <h2
              className="modal-title"
              id="detailTicketTitle"
              style={{ fontSize: "17px" }}
            >
              {t.title}
            </h2>
            <span
              className={"status-badge " + statusClass(t.status)}
              id="detailStatusBadge"
            >
              {t.status}
            </span>
            <span
              className={
                "exec-pill " + ("exec-" + t.execution?.state.toLowerCase())
              }
              id="detailExecBadge"
              style={{
                display:
                  t.execution &&
                  t.execution.state !== "Idle" &&
                  t.status !== "Closed"
                    ? "flex"
                    : "none",
              }}
            >
              Agent: {t.execution?.state}
              {s.agents.find((a) => a.id === t.execution?.agentId)?.name &&
                " · " +
                  s.agents.find((a) => a.id === t.execution?.agentId)?.name}
            </span>
          </div>
          <div className="detail-header-actions">
            <button
              type="button"
              className="icon-action-btn icon-edit-btn"
              id="detailEditBtn"
              onClick={() => {
                startEdit();
              }}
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
              onClick={() => {
                remove("ticket", t.id);
              }}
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
              aria-expanded={s.menu === "more"}
              onClick={() => patch({ menu: s.menu === "more" ? "" : "more" })}
              aria-haspopup="true"
            >
              More ▾
            </button>
            <div
              className={"dropdown-menu " + (s.menu === "more" ? "open" : "")}
              id="detailMoreMenu"
            >
              <button
                type="button"
                className="dropdown-item"
                id="toggleTicketAssistantBtn"
                onClick={() => patch({ assistant: true, menu: "" })}
              >
                Ask AI
              </button>
              <button
                type="button"
                className="dropdown-item"
                id="detailAddBlockerMenuBtn"
                onClick={() => {
                  startEdit();
                }}
              >
                {t.blocker ? "Update Blocker" : "Flag Blocker"}
              </button>
            </div>
            <button
              type="button"
              className="btn btn-subtle btn-sm"
              onClick={close}
              data-close="ticketDetailBackdrop"
              aria-label="Close"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="detail-split">
          <div className="detail-left-col">
            <div
              className="modal-body"
              id="detailViewBody"
              style={{ display: !s.editing ? "flex" : "none" }}
            >
              <div
                className="blocker-banner"
                id="detailBlockerBanner"
                style={{ display: t.blocker ? "flex" : "none" }}
              >
                <div>
                  <strong>Blocker:</strong>{" "}
                  <span id="detailBlockerText">{t.blocker}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  id="resolveBlockerBtn"
                  onClick={() => {
                    editTicket(t, { blocker: "" }, "Resolved blocker");
                  }}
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
                    value={t.status}
                    onChange={(e) =>
                      editTicket(
                        t,
                        { status: e.target.value },
                        "Status changed to " + e.target.value,
                      )
                    }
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
                    value={t.batchId || ""}
                    onChange={(e) => assign(t, e.target.value)}
                    style={{ height: "28px", fontSize: "12px" }}
                  >
                    <option value="">Unbatched</option>
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {label(b)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Type</span>
                  <span className="meta-value" id="detailTypeVal">
                    {t.type}
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Repository</span>
                  <span className="meta-value mono" id="detailRepoVal">
                    {g.connected ? g.repo : "Not connected"}
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">File Path</span>
                  <span className="meta-value mono" id="detailFilePathVal">
                    {g.folder + t.id + ".md"}
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Updated</span>
                  <span className="meta-value" id="detailDatesVal">
                    {t.updated}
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
                >
                  {t.description}
                </p>
              </div>

              <div className="detail-section">
                <h3 className="detail-section-title">Acceptance Criteria</h3>
                <div className="ac-list" id="detailAcList">
                  <Checks />
                </div>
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
                >
                  {t.notes || "No progress notes yet."}
                </p>
              </div>

              <div className="detail-section" id="detailActivitySection">
                <h3 className="detail-section-title">Activity</h3>
                <div className="activity-list" id="detailActivityList">
                  {t.activity
                    .slice()
                    .reverse()
                    .map((a, i) => (
                      <div className="activity-item" key={i}>
                        <span>{a.text}</span>
                        <span className="activity-time">{a.time}</span>
                      </div>
                    ))}
                </div>
              </div>

              <section
                className="verify-section"
                id="detailVerifySection"
                style={{ display: t.status === "Done" ? "flex" : "none" }}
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
                      {t.acceptanceCriteria.filter((a) => a.done).length +
                        " / " +
                        t.acceptanceCriteria.length +
                        " met"}
                    </div>
                  </div>
                  <div className="verify-stat">
                    <div className="meta-label">Tests</div>
                    <div className="meta-value" id="verifyTestsStat">
                      {t.testResult || "Not run"}
                    </div>
                  </div>
                  <div className="verify-stat">
                    <div className="meta-label">Review / Blockers</div>
                    <div className="meta-value" id="verifyBlockerStat">
                      {t.blocker || "Ready · None"}
                    </div>
                  </div>
                </div>
                <label className="ac-check-label" style={{ fontSize: "13px" }}>
                  <input
                    type="checkbox"
                    id="verifyCommitCheck"
                    checked={s.verified}
                    onChange={(e) => patch({ verified: e.target.checked })}
                  />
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
                    onClick={() => {
                      editTicket(
                        t,
                        { status: "In Progress" },
                        "Returned for changes",
                      );
                    }}
                  >
                    Return to In Progress
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    id="verifyCloseBtn"
                    disabled={!s.verified}
                    onClick={() =>
                      editTicket(
                        t,
                        { status: "Closed", execution: null },
                        "Verified and closed ticket",
                      )
                    }
                  >
                    Close Ticket
                  </button>
                </div>
              </section>

              <div
                className="closed-summary"
                id="detailClosedSummary"
                style={{ display: t.status === "Closed" ? "flex" : "none" }}
              >
                <span>
                  <strong>Closed</strong> — Implementation verified and
                  committed.
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  id="reopenClosedBtn"
                  onClick={() => {
                    editTicket(t, { status: "To Do" }, "Reopened ticket");
                  }}
                >
                  Reopen
                </button>
              </div>

              <section
                className="execute-section"
                id="executeAgentSection"
                style={{
                  display: !["Done", "Closed"].includes(t.status)
                    ? "flex"
                    : "none",
                }}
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
                    <span id="executeActionTitle">
                      {s.executeMode === "start"
                        ? "Start Task"
                        : "Continue Task"}
                    </span>
                  </h3>
                  <div
                    className="segmented-control"
                    role="group"
                    aria-label="Task Execution Mode"
                  >
                    <button
                      type="button"
                      className={
                        "segmented-btn " +
                        (s.executeMode === "start" ? "active" : "")
                      }
                      id="modeStartBtn"
                      onClick={() => mode("start")}
                    >
                      Start Task
                    </button>
                    <button
                      type="button"
                      className={
                        "segmented-btn " +
                        (s.executeMode === "continue" ? "active" : "")
                      }
                      id="modeContinueBtn"
                      onClick={() => mode("continue")}
                    >
                      Continue Task
                    </button>
                  </div>
                </div>

                <div
                  id="executeNoAgentsBox"
                  className="info-banner"
                  style={{
                    display: !agents.length ? "flex" : "none",
                  }}
                >
                  <span>No coding agents connected.</span>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    id="executeConnectAgentBtn"
                    onClick={() => {
                      open("agentsModalBackdrop", { agentConfig: false });
                    }}
                  >
                    Connect Agent
                  </button>
                </div>

                <div
                  id="executeControlsBox"
                  style={{
                    display: agents.length ? "flex" : "none",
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
                      {...field("executeAgentSelect", agents[0]?.id || "")}
                    >
                      {agents.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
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
                      {...field("executePromptTextarea", prompt)}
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
                      onClick={() => {
                        copy();
                      }}
                    >
                      Copy Prompt
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      id="sendToAgentBtn"
                      onClick={() => {
                        run();
                      }}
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
              style={{ display: s.editing ? "flex" : "none" }}
            >
              <div className="form-field">
                <label
                  className="field-label desktop-field"
                  htmlFor="editTitleInput"
                >
                  Ticket title *
                </label>
                <input
                  type="text"
                  className="input-control"
                  id="editTitleInput"
                  {...field("editTitleInput")}
                  placeholder="Ticket title *"
                  aria-label="Ticket title"
                />
              </div>
              <div className="form-field">
                <label
                  className="field-label desktop-field"
                  htmlFor="editDescInput"
                >
                  Description *
                </label>
                <textarea
                  className="textarea-control"
                  id="editDescInput"
                  {...field("editDescInput")}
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
                <TicketType id="editTypeSelect" />
                <div className="form-field">
                  <label className="field-label" htmlFor="editStatusSelect">
                    Status
                  </label>
                  <select
                    className="select-control"
                    id="editStatusSelect"
                    {...field("editStatusSelect", "To Do")}
                  >
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Done">Done</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>
              <div className="form-field">
                <label
                  className="field-label desktop-field"
                  htmlFor="editBlockerInput"
                >
                  Blocker
                </label>
                <input
                  type="text"
                  className="input-control"
                  id="editBlockerInput"
                  {...field("editBlockerInput")}
                  placeholder="Blocker (leave blank if none)"
                  aria-label="Blocker"
                />
              </div>
              <div className="form-field">
                <label
                  className="field-label desktop-field"
                  htmlFor="editNotesInput"
                >
                  Progress notes
                </label>
                <textarea
                  className="textarea-control"
                  id="editNotesInput"
                  {...field("editNotesInput")}
                  style={{ minHeight: "64px" }}
                  placeholder="Progress Notes"
                  aria-label="Progress Notes"
                ></textarea>
              </div>
              <div className="form-field">
                <label
                  className="field-label desktop-field"
                  htmlFor="editAcInput"
                >
                  Acceptance criteria
                </label>
                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    type="text"
                    className="input-control"
                    id="editAcInput"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCriterion("editAcInput");
                      }
                    }}
                    {...field("editAcInput")}
                    placeholder="Acceptance Criteria (add item...)"
                    aria-label="Acceptance Criteria"
                    style={{ flex: "1" }}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary"
                    id="addEditAcBtn"
                    onClick={() => {
                      addCriterion("editAcInput");
                    }}
                  >
                    Add
                  </button>
                </div>
                <div
                  className="ac-list"
                  id="editAcList"
                  style={{ marginTop: "6px" }}
                >
                  <Criteria />
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "8px",
                  marginTop: "8px",
                }}
              >
                <TypeLegend />
                <button
                  type="button"
                  className="btn btn-secondary"
                  id="cancelEditBtn"
                  onClick={() => {
                    patch({ editing: false });
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  id="saveEditBtn"
                  onClick={() => {
                    saveTicket(true);
                  }}
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>

          <aside
            className={"ticket-assistant-pane " + (s.assistant ? "open" : "")}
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
                onClick={() => {
                  patch({ assistant: false });
                }}
                aria-label="Collapse AI Assistant"
              >
                ✕
              </button>
            </div>

            <div className="assistant-messages" id="ticketAssistantMessages">
              <Messages scoped={true} />
            </div>

            <div className="assistant-input-area">
              <form
                className="assistant-form"
                id="ticketAssistantForm"
                onSubmit={(e) => {
                  e.preventDefault();
                  send(true, e.currentTarget.querySelector("input")!.value);
                  e.currentTarget.reset();
                }}
              >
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
              <div className="assistant-footer">Simulated AI assistant</div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
