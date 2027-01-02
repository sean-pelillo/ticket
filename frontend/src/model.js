export function initialState() {
  return {
    syncPreview: null,
    activeView: "tickets",
    selectedBatchId: "",
    batchSearchQuery: "",
    activeProjectId: "",
    /** @type {Record<string,boolean>} */ expandedBatchIds: {},
    unbatchedCollapsed: false,
    /** @type {Record<string,{pending:boolean,batchId?:string|null,positions?:Record<string,number>,status?:string}>} */
    moveFeedback: {},
    github: {
      authenticated: false,
      account: "",
      connected: false,
      repo: "",
      branch: "main",
      folder: "tickets/",
      lastSynced: null,
    },
    settings: {
      defaultFolder: "tickets/",
      defaultAgentId: "",
      ticketFormat: "Markdown with JSON metadata",
    },
    filters: {
      search: "",
    },
    aiFloatingOpen: false,
    account: {
      created: false,
      loggedIn: false,
      firstName: "",
      lastName: "",
      name: "",
      email: "",
    },
    onboarding: {
      collapsed: false,
      dismissed: false,
      agentSkipped: false,
      /** @type {Record<string,boolean>} */ steps: {
        account: false,
        github: false,
        repo: false,
        folder: false,
        agent: false,
        ticket: false,
      },
    },
    /** @type {Record<string,{role:string,text:string}[]>} */ ticketChats: {},
    nextTicketNum: 1,
    activeTicketId: null,
    executeMode: "start",
    editingAgentId: null,
    agents: [
      {
        id: "codex",
        name: "Codex",
        short: "CX",
        description: "OpenAI terminal coding agent.",
        connected: false,
        method: "Local CLI",
        command: "codex",
        directory: "~/projects/ticket",
      },
      {
        id: "claude-code",
        name: "Claude Code",
        short: "CC",
        description: "Anthropic agentic CLI.",
        connected: false,
        method: "Local CLI",
        command: "claude",
        directory: "~/projects/ticket",
      },
    ],
    /** @type {import('./types').Ticket[]} */ tickets: [],
    /** @type {import('./types').Project[]} */ projects: [],
    batchOpen: false,
    dialogs: /** @type {string[]} */ ([]),
    fields: /** @type {Record<string,string>} */ ({}),
    asking: false,
    notice: "",
    menu: "",
    searchOpen: false,
    syncing: false,
    editing: false,
    verified: false,
    agentConfig: false,
    signup: false,
    passwordRecovery: false,
    authDismissed: false,
    step: "",
    error: "",
    /** @type {{text:string,done:boolean}[]} */ criteria: [],
    assistant: false,
    projectId: "",
    batchId: "",
    confirm: /** @type {{kind:string,id:string}|null} */ (null),
    loading: true,
    authReady: false,
    refreshing: false,
    backendError: "",
  };
}
export const ONBOARDING_STEPS = [
  { id: "account", label: "Create your account", optional: false },
  { id: "github", label: "Connect GitHub", optional: false },
  { id: "repo", label: "Select repository and branch", optional: false },
  { id: "folder", label: "Configure ticket folder", optional: false },
  { id: "agent", label: "Connect a coding agent", optional: true },
  {
    id: "ticket",
    label: "Create or import your first ticket",
    optional: false,
  },
];
/** @param {ReturnType<typeof initialState>} state */
export function selectors(state) {
  function getActiveProject() {
    return state.projects.find((p) => p.id === state.activeProjectId) || null;
  }

  function formatBatchLabel(batch) {
    if (!batch) return "";
    return batch.code ? `${batch.code} | ${batch.name}` : batch.name;
  }

  function formatTicketLabel(ticket) {
    if (!ticket) return "";
    return `${ticket.id} | ${ticket.title}`;
  }
  function statusClass(status) {
    return "status-" + status.toLowerCase().replace(/\s+/g, "-");
  }

  function getProjectBatches() {
    const proj = getActiveProject();
    return proj?.batches ?? [];
  }

  function isBatchCompleted(batch) {
    if (!batch) return false;
    if (batch.status) return batch.status === "completed";
    const bt = state.tickets.filter((t) => t.batchId === batch.id);
    return bt.length > 0 && bt.every((t) => t.status === "Closed");
  }

  function getDefaultBatchIdForProject() {
    const ordered = getProjectBatches()
      .slice()
      .sort((a, b) => (a.code || "").localeCompare(b.code || ""));
    if (ordered.length === 0) return "all";
    const firstIncomplete = ordered.find((b) => !isBatchCompleted(b));
    return firstIncomplete ? firstIncomplete.id : ordered[0].id;
  }

  function getSelectedBatch() {
    if (
      state.selectedBatchId === "all" ||
      state.selectedBatchId === "unbatched"
    )
      return null;
    return (
      getProjectBatches().find((b) => b.id === state.selectedBatchId) || null
    );
  }

  function getFilteredTickets() {
    if (!getActiveProject()) return [];
    const q = state.filters.search.trim().toLowerCase();
    const batches = getProjectBatches();
    const validBatchIds = new Set(batches.map((b) => b.id));
    const selectedBatch = getSelectedBatch();

    let list = state.tickets.filter((t) => {
      if (state.selectedBatchId === "unbatched") {
        if (t.batchId && validBatchIds.has(t.batchId)) return false;
      } else if (selectedBatch && t.batchId !== selectedBatch.id) {
        return false;
      }
      if (q) {
        const hay =
          `${t.id} ${t.title} ${t.description} ${t.type}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort(
      (a, b) =>
        (a.order ?? Number.MAX_SAFE_INTEGER) -
          (b.order ?? Number.MAX_SAFE_INTEGER) || a.id.localeCompare(b.id),
    );

    return list;
  }

  function generateExecutionPrompt(ticket, mode) {
    const repoName = state.github.connected
      ? state.github.repo
      : "No repository connected";
    const filePath = `${state.github.folder}${ticket.id}.md`;
    const batch = ticket.batchId
      ? getProjectBatches().find((b) => b.id === ticket.batchId)
      : null;
    const batchLine = batch ? `\nBatch: ${formatBatchLabel(batch)}` : "";
    const acLines = ticket.acceptanceCriteria.length
      ? ticket.acceptanceCriteria
          .map((ac) => `- [${ac.done ? "x" : " "}] ${ac.text}`)
          .join("\n")
      : "- None specified";
    const progressLines = ticket.activity.length
      ? ticket.activity.map((a) => `- ${a.time}: ${a.text}`).join("\n")
      : "- No prior progress recorded";

    if (mode === "continue") {
      return `Continue work on ticket ${formatTicketLabel(ticket)}.
Repository: ${repoName}${batchLine}
Ticket file: ${filePath}

Description:
${ticket.description}

Acceptance Criteria:
${acLines}

Recent Progress Notes:
${progressLines}

Instructions:
Review the existing ticket file, implementation progress, previous changes, and outstanding acceptance criteria.
Resume unfinished work without duplicating completed implementation.
Validate the completed changes, run relevant tests, and update the ticket file with the latest progress and remaining blockers.`;
    }

    return `Implement ticket ${formatTicketLabel(ticket)}.
Repository: ${repoName}${batchLine}
Ticket file: ${filePath}

Description:
${ticket.description}

Acceptance Criteria:
${acLines}

Instructions:
Read the complete ticket file and review the existing repository structure and relevant project instructions.
Implement the ticket's requirements and acceptance criteria.
Run relevant tests and validate the implementation.
Update the ticket file with implementation progress, completed acceptance criteria, test results, and any outstanding blockers.
Do not modify unrelated functionality.`;
  }

  return {
    project: getActiveProject(),
    batches: getProjectBatches(),
    batch: getSelectedBatch(),
    list: getFilteredTickets(),
    label: formatBatchLabel,

    statusClass,
    generateExecutionPrompt,
    getDefaultBatchIdForProject,
  };
}
