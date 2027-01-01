export function initialState() {
  return {
    activeView: "tickets",
    selectedBatchId: "",
    batchSearchQuery: "",
    activeProjectId: "",
    /** @type {Record<string,boolean>} */ expandedBatchIds: {},
    unbatchedCollapsed: false,
    justDroppedTicketId: null,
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
      ticketFormat: "Markdown with YAML frontmatter",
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
        command: "codex --full-auto",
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
    /** @type {{role:string,text:string}[]} */ messages: [],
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

  function getBatchLockInfo(batch) {
    if (!batch) return { locked: false, blockingBatch: null };
    const ordered = getProjectBatches()
      .slice()
      .sort((a, b) => (a.code || "").localeCompare(b.code || ""));
    for (const prev of ordered) {
      if (prev.id === batch.id) break;
      if (!isBatchCompleted(prev)) {
        return { locked: true, blockingBatch: prev };
      }
    }
    return { locked: false, blockingBatch: null };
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

  function buildSimulatedAiResponse(query) {
    const q = query.toLowerCase();
    const batches = getProjectBatches();
    const selectedBatch = getSelectedBatch();
    const batchTickets = selectedBatch
      ? state.tickets.filter((t) => t.batchId === selectedBatch.id)
      : state.tickets;
    const unbatchedTickets = state.tickets.filter((t) => !t.batchId);

    const scopeTickets = batchTickets;
    const blocked = scopeTickets.filter((t) => Boolean(t.blocker));
    const inProgress = scopeTickets.filter((t) => t.status === "In Progress");
    const awaitingVerify = scopeTickets.filter((t) => t.status === "Done");
    const todoTickets = scopeTickets.filter((t) => t.status === "To Do");
    const repoContext = state.github.connected
      ? `${state.github.repo} (${state.github.branch}, ${state.github.folder})`
      : `local workspace (${state.github.folder})`;

    if (q.includes("unbatched") || q.includes("backlog")) {
      const openUnbatched = unbatchedTickets.filter(
        (t) => t.status !== "Closed",
      );
      if (openUnbatched.length === 0) {
        return `There are no open unbatched tickets. ${batches.length} ${batches.length === 1 ? "batch is" : "batches are"} configured in Backlog.`;
      }
      return (
        `Unbatched tickets (${openUnbatched.length} open):\n` +
        openUnbatched
          .slice(0, 4)
          .map((t) => `• ${formatTicketLabel(t)} (${t.status})`)
          .join("\n")
      );
    }

    if (q.includes("batch") || q.includes("remain") || q.includes("summar")) {
      if (selectedBatch) {
        const batchLabel = formatBatchLabel(selectedBatch);
        const openBatch = batchTickets.filter((t) => t.status !== "Closed");
        const closedCount = batchTickets.length - openBatch.length;
        if (q.includes("remain")) {
          if (openBatch.length === 0) {
            return `All ${batchTickets.length} tickets in ${batchLabel} are Closed.`;
          }
          return (
            `${batchLabel} has ${openBatch.length} remaining (${closedCount}/${batchTickets.length} closed):\n` +
            openBatch
              .map(
                (t) =>
                  `• ${formatTicketLabel(t)} (${t.status})${t.blocker ? " [Blocked]" : ""}`,
              )
              .join("\n")
          );
        }
        return `${batchLabel}: ${closedCount}/${batchTickets.length} closed, ${inProgress.length} In Progress, ${awaitingVerify.length} awaiting verification, ${blocked.length} blocked.`;
      }
      if (batches.length === 0) {
        return `No batches created yet. ${unbatchedTickets.length} unbatched tickets in Backlog.`;
      }
      return (
        `Batches (${batches.length}):\n` +
        batches
          .map((b) => {
            const bt = state.tickets.filter((t) => t.batchId === b.id);
            const closed = bt.filter((t) => t.status === "Closed").length;
            return `• ${formatBatchLabel(b)} — ${closed}/${bt.length} closed`;
          })
          .join("\n")
      );
    }

    if (q.includes("block")) {
      if (blocked.length === 0) {
        return "No tickets currently have active blockers.";
      }
      return (
        `${blocked.length} ${blocked.length === 1 ? "ticket has" : "tickets have"} unresolved blockers:\n` +
        blocked
          .map((t) => `• ${formatTicketLabel(t)} (${t.status}) — ${t.blocker}`)
          .join("\n")
      );
    }

    if (q.includes("verif") || q.includes("done") || q.includes("close")) {
      if (awaitingVerify.length === 0) {
        return "No tickets are currently in Done awaiting verification.";
      }
      return (
        `Ready for verification (${awaitingVerify.length}):\n` +
        awaitingVerify
          .map((t) => `• ${formatTicketLabel(t)} (${t.testResult})`)
          .join("\n")
      );
    }

    if (q.includes("progress") || q.includes("working") || q.includes("next")) {
      if (inProgress.length === 0) {
        return "No tickets are currently In Progress.";
      }
      return (
        `In Progress (${inProgress.length}):\n` +
        inProgress
          .map(
            (t) => `• ${formatTicketLabel(t)}${t.blocker ? " [Blocked]" : ""}`,
          )
          .join("\n")
      );
    }

    if (q.includes("to do") || q.includes("todo") || q.includes("start")) {
      if (todoTickets.length === 0) {
        return "No tickets are currently in To Do.";
      }
      return (
        `Ready to start (${todoTickets.length}):\n` +
        todoTickets
          .slice(0, 4)
          .map((t) => `• ${formatTicketLabel(t)}`)
          .join("\n")
      );
    }

    if (q.includes("create") || q.includes("new ticket")) {
      return 'Click "+ New Ticket" to add a ticket. Include a concise title and 2–3 testable acceptance criteria so a coding agent can execute cleanly.';
    }

    const scopeLabel = selectedBatch
      ? `${formatBatchLabel(selectedBatch)} (${batchTickets.length} tickets)`
      : `${state.tickets.length} total tickets across ${batches.length} batches`;
    return `${repoContext}: ${scopeLabel}, ${unbatchedTickets.length} unbatched. Ask about remaining tickets, blockers, or tickets ready to verify.`;
  }

  function buildTicketAiResponse(ticket, query) {
    const q = query.toLowerCase();
    const remainingAc = ticket.acceptanceCriteria.filter((ac) => !ac.done);
    const doneAc = ticket.acceptanceCriteria.filter((ac) => ac.done);

    if (q.includes("block") || q.includes("why")) {
      if (!ticket.blocker) {
        return `${ticket.id} has no active blocker. Its current status is ${ticket.status}.`;
      }
      return `${ticket.id} is blocked by: ${ticket.blocker}.\n\nNext step: Resolve that dependency or decision, click Resolve in the blocker banner, then resume with a coding agent.`;
    }

    if (
      q.includes("accept") ||
      q.includes("criteria") ||
      q.includes("sufficien")
    ) {
      if (ticket.acceptanceCriteria.length === 0) {
        return `${ticket.id} has no acceptance criteria yet. Add 2–3 testable criteria in Edit mode before sending to a coding agent.`;
      }
      return (
        `${ticket.id} has ${ticket.acceptanceCriteria.length} acceptance criteria (${doneAc.length} met, ${remainingAc.length} remaining). ` +
        (remainingAc.length > 0
          ? `Remaining:\n${remainingAc.map((ac) => `• ${ac.text}`).join("\n")}`
          : "All criteria are checked off and appear sufficient for verification.")
      );
    }

    if (q.includes("verif") || q.includes("ready") || q.includes("close")) {
      const issues = [];
      if (remainingAc.length > 0)
        issues.push(`${remainingAc.length} unchecked acceptance criteria`);
      if (ticket.blocker) issues.push(`unresolved blocker (${ticket.blocker})`);
      if (ticket.status !== "Done")
        issues.push(`status is ${ticket.status} (needs Done)`);
      if (issues.length === 0) {
        return `${ticket.id} is ready for verification: all ${doneAc.length} acceptance criteria are met, tests report "${ticket.testResult}", and there are no blockers.`;
      }
      return `${ticket.id} is not ready to close yet: ${issues.join("; ")}.`;
    }

    if (q.includes("note") || q.includes("explain")) {
      return ticket.notes
        ? `Implementation notes for ${ticket.id}:\n${ticket.notes}`
        : `${ticket.id} has no implementation notes yet. Add architectural constraints or file paths in Edit mode.`;
    }

    if (q.includes("split") || q.includes("smaller") || q.includes("break")) {
      if (ticket.acceptanceCriteria.length <= 2) {
        return `${ticket.id} is already compact (${ticket.acceptanceCriteria.length} criteria) and works well as a single ticket.`;
      }
      return `You could split ${ticket.id} into:\n• Part 1: ${ticket.acceptanceCriteria[0].text}\n• Part 2: ${ticket.acceptanceCriteria
        .slice(1)
        .map((ac) => ac.text)
        .join("; ")}`;
    }

    if (q.includes("prompt") || q.includes("improve")) {
      return `To sharpen the execution prompt for ${ticket.id}, specify exact target files in ${state.github.folder} and focus on the ${remainingAc.length || "core"} remaining requirement(s).`;
    }

    if (remainingAc.length > 0) {
      return (
        `For ${ticket.id} (${ticket.status}), ${remainingAc.length} acceptance ${remainingAc.length === 1 ? "criterion remains" : "criteria remain"}:\n` +
        remainingAc.map((ac) => `• ${ac.text}`).join("\n") +
        (ticket.blocker
          ? `\n\nActive blocker: ${ticket.blocker}`
          : "\n\nNext step: Use Continue Task with a connected coding agent.")
      );
    }

    return `${ticket.id} (${ticket.status}) has all acceptance criteria met${ticket.blocker ? `, but has a blocker: ${ticket.blocker}` : " and is ready for verification"}.`;
  }

  return {
    project: getActiveProject(),
    batches: getProjectBatches(),
    batch: getSelectedBatch(),
    list: getFilteredTickets(),
    label: formatBatchLabel,
    lock: getBatchLockInfo,
    statusClass,
    generateExecutionPrompt,
    buildSimulatedAiResponse,
    buildTicketAiResponse,
    getDefaultBatchIdForProject,
  };
}
