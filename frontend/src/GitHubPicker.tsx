import "./github.css";
import { useEffect, useState } from "react";
import { Select } from "./Select";
import { useApp } from "./context";
type Catalog = {
  authorized: boolean;
  repos: { name: string; branch: string }[];
  install: string;
};
export function GitHubPicker({
  guide = false,
  newProject = false,
}: {
  guide?: boolean;
  newProject?: boolean;
}) {
  const { githubRequest, connectRepo, complete, g, s, close } = useApp();
  const [catalog, setCatalog] = useState<Catalog>();
  const [repo, select] = useState("");
  const [branches, setBranches] = useState<string[]>([]);
  const [branch, setBranch] = useState("");
  const [folder, setFolder] = useState(newProject ? "tickets/" : g.folder);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [revision, reload] = useState(0);
  useEffect(() => {
    let active = true;
    setBusy(true);
    setError("");
    setBranches([]);
    async function load() {
      const data = (await githubRequest("repositories")) as Catalog;
      if (!active) return;
      setCatalog(data);
      if (!data.authorized) return;
      if (data.repos.length) complete("github");
      select(
        data.repos.find((r) => r.name === repo)?.name ||
          (!newProject && data.repos.find((r) => r.name === g.repo)?.name) ||
          data.repos[0]?.name ||
          "",
      );
    }
    load()
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [revision]);
  useEffect(() => {
    if (!repo || !catalog?.authorized) return;
    let active = true;
    setBusy(true);
    setError("");
    setBranches([]);
    setFolder(s.projects.find((p) => p.repo === repo)?.folder || "tickets/");
    githubRequest("branches", { repo })
      .then((result: unknown) => {
        if (!active) return;
        const data = result as { authorized: boolean; branches: string[] };
        if (!data.authorized) {
          setCatalog(undefined);
          return;
        }
        const names = data.branches;
        const preferred =
          catalog.repos.find((r) => r.name === repo)?.branch || "";
        setBranches(names);
        setBranch(
          repo === g.repo && names.includes(g.branch)
            ? g.branch
            : names.includes(preferred)
              ? preferred
              : names[0] || "",
        );
        if (!names.length) setError("Create a branch on GitHub and refresh.");
      })
      .catch((e: Error) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [repo, catalog]);
  async function authorize() {
    setBusy(true);
    try {
      const data = (await githubRequest("start")) as { url: string };
      window.location.assign(data.url);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }
  return (
    <form
      id="connectProjectForm"
      className="gh-flow"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy || !branches.includes(branch)) return;
        setBusy(true);
        try {
          const current = (await githubRequest("branches", { repo })) as {
            branches?: string[];
          };
          if (!current.branches?.includes(branch))
            throw new Error("Access or branch changed. Refresh and try again.");
          if (await connectRepo(repo, branch, folder, guide)) {
            if (!guide) close();
          } else
            setError(
              "Unable to save this project. Check the folder and try again.",
            );
        } catch (e) {
          setError((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="gh-summary">
        <strong>
          {catalog?.authorized
            ? "GitHub connected"
            : "Connect your GitHub account"}
        </strong>
        <span>
          {catalog?.authorized
            ? "Choose where ticket files belong. You’ll review changes before each sync."
            : "Authorize ticketConfig, then choose which repositories it can access."}
        </span>
      </div>
      {busy && <p role="status">Loading GitHub…</p>}
      {error && <p role="alert">{error}</p>}
      {!catalog?.authorized ? (
        !busy && (
          <button type="button" className="btn btn-primary" onClick={authorize}>
            Connect GitHub
          </button>
        )
      ) : (
        <>
          {!catalog.repos.length ? (
            <p>
              Install the app with Manage access, choose repositories, then
              select Refresh.
            </p>
          ) : (
            <>
              <div className="gh-field">
                <label className="field-label" htmlFor="newProjRepoInput">
                  Repository
                </label>
                <Select
                  id="newProjRepoInput"
                  disabled={busy}
                  value={repo}
                  ariaLabel="Repository"
                  options={catalog.repos.map((r) => ({
                    value: r.name,
                    label: r.name,
                  }))}
                  onChange={select}
                />
              </div>
              <div className="gh-field">
                <label className="field-label" htmlFor="newProjBranchInput">
                  Branch
                </label>
                <Select
                  id="newProjBranchInput"
                  value={branch}
                  disabled={busy}
                  ariaLabel="Branch"
                  options={branches.map((b) => ({ value: b, label: b }))}
                  onChange={setBranch}
                />
              </div>
              {!guide && (
                <label className="field-label">
                  Ticket folder
                  <input
                    pattern="([a-zA-Z0-9_.\-]+/)*[a-zA-Z0-9_.\-]+/?"
                    title="Use a relative path such as tickets/"
                    required
                    className="input-control"
                    value={folder}
                    onChange={(e) => setFolder(e.target.value)}
                  />
                </label>
              )}
              {branch && (
                <div className="gh-path">
                  Ticket path{" "}
                  <code>
                    {repo}/{(guide ? g.folder : folder).replace(/\/?$/, "/")}
                    00001.md
                  </code>
                </div>
              )}
              <button
                type="submit"
                disabled={busy || !branches.length}
                className="btn btn-primary"
              >
                {guide
                  ? "Save repository"
                  : s.projects.some((p) => p.repo === repo)
                    ? "Update project"
                    : "Connect Project"}
              </button>
            </>
          )}{" "}
          <div className="gh-actions">
            <a href={catalog.install} target="_blank" rel="noopener noreferrer">
              Manage access ↗
            </a>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={busy}
              onClick={() => reload(revision + 1)}
            >
              Refresh
            </button>
            <button
              type="button"
              className="btn btn-subtle"
              disabled={busy}
              onClick={authorize}
            >
              Switch account
            </button>
          </div>
        </>
      )}
    </form>
  );
}
