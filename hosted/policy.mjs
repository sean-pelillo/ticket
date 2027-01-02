export function allowed(grant, path, method, body) {
  const [, api, group, id, collection, ticket] = path.split("/");
  if (api !== "api" || group !== "projects") return false;
  if (!id) return method === "GET";
  if (id !== grant.project) return false;
  if (method === "GET")
    return ["batches", "tickets", "assignments", "activity_records"].includes(
      collection,
    );
  if (method !== "POST" || collection !== "commands" || ticket || !grant.write)
    return false;
  return (
    [
      "ticket.create",
      "ticket.update",
      "batch.create",
      "batch.update",
      "batch.complete",
      "assignment.create",
    ].includes(body.action) ||
    (grant.remove &&
      ["ticket.delete", "batch.delete", "assignment.delete"].includes(
        body.action,
      ))
  );
}
