export function ticketFolder(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  const folder = trimmed.endsWith("/") ? trimmed : trimmed + "/";
  if (
    folder.length > 300 ||
    !/^([\w.-]+\/)+$/.test(folder) ||
    folder.split("/").some((part) => /^(\.{1,2}|\.git(hub)?)$/i.test(part))
  )
    return null;
  return folder;
}
export const folderHint =
  "Use a relative folder such as tickets/ or docs/tickets/. Avoid spaces, .git, .github and parent paths.";
