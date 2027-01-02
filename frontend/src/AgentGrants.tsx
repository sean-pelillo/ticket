import { useState } from "react";
import { useApp } from "./context";
type Grant = {
  id: string;
  metadata: { name: string; client: string };
  scope: string[];
  expiresAt?: number;
};
export function AgentGrants() {
  const { grants, s } = useApp();
  const [items, setItems] = useState<Grant[]>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState("");
  const [notice, setNotice] = useState("");
  async function load(id?: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await grants(id);
      if (id) {
        setItems((old) => old?.filter((g) => g.id !== id));
        setConfirm("");
        setNotice(
          "Access revoked. The change may take a minute to reach all locations.",
        );
      } else if (Array.isArray(result)) setItems(result);
      else throw Error();
    } catch {
      setError(
        "Could not " +
          (id ? "revoke access" : "load connections") +
          ". Refresh and try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (!s.account.loggedIn) return null;
  return (
    <section className="agent-grants">
      <button
        className="btn btn-secondary"
        id="manageGrants"
        disabled={busy}
        onClick={() => load()}
      >
        {busy
          ? "Checking…"
          : items
            ? "Refresh agent access"
            : "Manage agent access"}
      </button>
      {error && <p role="alert">{error}</p>}
      <p role="status">{notice}</p>
      {items?.length === 0 && (
        <p>
          No hosted authorizations found. New connections can take a minute to
          appear.
        </p>
      )}
      {items?.map((g) => (
        <div key={g.id} style={{ overflowWrap: "anywhere", paddingBlock: 8 }}>
          <strong>
            {g.metadata.client} · {g.metadata.name}
          </strong>
          <p>
            {g.scope.includes("tickets:delete")
              ? "Read, write and delete"
              : g.scope.includes("tickets:write")
                ? "Read and write"
                : "Read only"}
            {g.expiresAt
              ? " · Expires " +
                new Date(g.expiresAt * 1000).toLocaleDateString()
              : ""}
          </p>
          {confirm === g.id ? (
            <>
              <p>Stop this client from accessing this project?</p>
              <button
                className="btn btn-secondary"
                disabled={busy}
                onClick={() => setConfirm("")}
              >
                Cancel
              </button>{" "}
              <button
                className="btn btn-danger"
                disabled={busy}
                onClick={() => load(g.id)}
              >
                Confirm revocation
              </button>
            </>
          ) : (
            <button
              className="btn btn-secondary"
              disabled={busy}
              onClick={() => setConfirm(g.id)}
            >
              Revoke access
            </button>
          )}
        </div>
      ))}
    </section>
  );
}
