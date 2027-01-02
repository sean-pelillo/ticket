import type { Project, Ticket, Batch } from "./types";

export const statusToDb: Record<string, string> = {
  "To Do": "todo",
  "In Progress": "in_progress",
  Done: "done",
  Closed: "closed",
};
export const statusToUi: Record<string, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
  closed: "Closed",
};

type ApiProject = {
  default_agent_id?: string | null;
  id: string;
  name: string;
  repo?: string;
  branch?: string;
  folder?: string;
  last_synced?: string | null;
  next_ticket_number?: number;
  next_batch_number?: number;
};
type ApiBatch = {
  id: string;
  project_id: string;
  number: number;
  name: string;
  description?: string;
  status?: "open" | "locked" | "completed";
};
type ApiTicket = {
  id: string;
  project_id: string;
  batch_id?: string | null;
  number: number;
  title: string;
  description?: string;
  type?: string;
  status: string;
  priority?: string;
  blocker?: string | null;
  execution?: { state: string; agentId?: string | null } | null;
  test_result?: string;
  created_at?: string;
  updated_at?: string;
  notes?: string;
  acceptance_criteria?: { done: boolean; text: string }[];
  position?: number;
};
type ApiActivity = {
  ticket_id?: string | null;
  action?: string;
  text?: string;
  created_at?: string;
};

function timestamp(value: unknown): string {
  if (typeof value !== "string" || !value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toISOString().slice(0, 16).replace("T", " ");
}

function day(value: unknown): string {
  const text = timestamp(value);
  return text.slice(0, 10);
}

export function mapWorkspace(payload: {
  projects?: ApiProject[];
  batches?: ApiBatch[];
  tickets?: ApiTicket[];
  activity_records?: ApiActivity[];
}): Project[] {
  const activity = payload.activity_records ?? [];
  const batches = payload.batches ?? [];
  const tickets = payload.tickets ?? [];
  return (payload.projects ?? []).map((project) => {
    const projectTickets: Ticket[] = tickets
      .filter((ticket) => ticket.project_id === project.id)
      .map((ticket) => {
        const entries = activity
          .filter((item) => item.ticket_id === ticket.id)
          .slice()
          .sort((a, b) =>
            String(a.created_at).localeCompare(String(b.created_at)),
          )
          .map((item) => ({
            text: item.text || item.action || "Updated",
            time: timestamp(item.created_at),
          }));
        const execution =
          ticket.execution && typeof ticket.execution === "object"
            ? ticket.execution
            : null;
        return {
          id: String(ticket.number).padStart(5, "0"),
          dbId: ticket.id,
          number: ticket.number,
          batchId: ticket.batch_id ?? null,
          title: ticket.title,
          description: ticket.description ?? "",
          type: ticket.type || "Feature",
          status: statusToUi[ticket.status] || ticket.status,
          priority: ticket.priority || "Medium",
          blocker: ticket.blocker ?? null,
          execution,
          testResult: ticket.test_result || "Not run",
          created: day(ticket.created_at),
          updated: day(ticket.updated_at || ticket.created_at),
          notes: ticket.notes || "",
          acceptanceCriteria: Array.isArray(ticket.acceptance_criteria)
            ? ticket.acceptance_criteria
            : [],
          activity: entries,
          order:
            typeof ticket.position === "number" ? ticket.position : undefined,
        } satisfies Ticket;
      });
    const projectBatches: Batch[] = batches
      .filter((batch) => batch.project_id === project.id)
      .sort((a, b) => a.number - b.number)
      .map((batch) => ({
        id: batch.id,
        number: batch.number,
        code: String(batch.number).padStart(3, "0"),
        name: batch.name,
        description: batch.description || "",
        status: batch.status || "open",
      }));
    return {
      id: project.id,
      defaultAgentId: project.default_agent_id || "",
      name: project.name,
      repo: project.repo || "",
      branch: project.branch || "main",
      folder: project.folder || "tickets/",
      lastSynced: project.last_synced ? timestamp(project.last_synced) : null,
      lastSyncedIso: project.last_synced || null,
      tickets: projectTickets,
      batches: projectBatches,
      nextTicketNum: project.next_ticket_number ?? 1,
      nextBatchNum: project.next_batch_number ?? 1,
    } satisfies Project;
  });
}
