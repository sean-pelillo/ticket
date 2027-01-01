import { useApp } from "./context";
type Preview = {
  error?: string;
  revision: string;
  repo: string;
  branch: string;
  folder: string;
  push: string[];
  pull: string[];
  conflicts: string[];
};
export function SyncDialog() {
  const { s, close, sync } = useApp();
  const plan = s.syncPreview as Preview | null;
  if (!plan) return null;
  const blocked = !!(plan.error || plan.conflicts.length);
  return (
    <div
      className="modal-backdrop open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="syncTitle"
    >
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title" id="syncTitle">
            Review GitHub sync
          </h2>
        </div>
        <div className="modal-body gh-flow">
          {plan.error ? (
            <p role="alert">{plan.error}</p>
          ) : (
            <>
              <div className="gh-summary">
                <strong>{plan.repo}</strong>
                <code>
                  {plan.branch} · {plan.folder}
                </code>
              </div>
              {(
                [
                  ["Conflicts", plan.conflicts],
                  ["Import from GitHub", plan.pull],
                  ["Commit to GitHub", plan.push],
                ] as const
              ).map(([label, files]) =>
                files.length ? (
                  <div key={label}>
                    <strong>
                      {label} ({files.length})
                    </strong>
                    <p>{files.join(", ")}</p>
                  </div>
                ) : null,
              )}
              {blocked ? (
                <p role="alert">
                  Nothing changed. Check for edits on both sides, deleted files,
                  invalid Markdown or gaps in new ticket numbers. Restore or
                  reconcile the files, then retry.
                </p>
              ) : plan.push.length ? (
                <p>
                  One commit will publish the listed tickets, including notes
                  and acceptance criteria, to everyone with repository access.
                </p>
              ) : !plan.pull.length ? (
                <p>Both copies match. Apply to record this check.</p>
              ) : (
                <p>
                  Incoming edits update matching tickets. New tickets go to the
                  backlog.
                </p>
              )}
            </>
          )}
        </div>
        <div className="modal-footer">
          <button
            className="btn btn-secondary"
            disabled={s.syncing}
            onClick={close}
          >
            Cancel
          </button>
          <button
            className="btn btn-primary"
            disabled={s.syncing}
            onClick={() => sync(blocked ? undefined : plan.revision)}
          >
            {s.syncing ? "Syncing…" : blocked ? "Retry preview" : "Apply sync"}
          </button>
        </div>
      </div>
    </div>
  );
}
