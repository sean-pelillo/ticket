export function initialState() {
  const state = {
    activeView: "tickets",
    selectedBatchId: "batch_001",
    batchSearchQuery: "",
    activeProjectId: "proj_ticket",
    /** @type {Record<string,boolean>} */ expandedBatchIds: {},
    unbatchedCollapsed: false,
    justDroppedTicketId: null,
    github: {
      authenticated: false,
      account: "@sean-pelillo",
      connected: false,
      repo: "sean-pelillo/ticket",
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
    nextTicketNum: 10,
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
    tickets: [
      {
        id: "00001",
        title: "GitHub OAuth & Repository Auth",
        type: "Feature",
        status: "In Progress",
        priority: "Critical",
        blocker: null,
        execution: { state: "Running", agentId: "claude-code" },
        testResult: "14/16 passing",
        created: "2026-12-26",
        updated: "2026-12-31",
        description:
          "Implement GitHub OAuth flow and scoped repository token handling so Ticket can read and commit ticket Markdown files.",
        acceptanceCriteria: [
          {
            text: "Users can initiate OAuth sign-in from the header",
            done: true,
          },
          {
            text: "Repository and branch selectors populate after auth",
            done: true,
          },
          {
            text: "Expired tokens prompt clean re-authentication",
            done: false,
          },
        ],
        notes:
          "Using PKCE flow for client-side token exchange. Scope limited to repo contents.",
        activity: [
          {
            text: "Started implementation of OAuth callback handler",
            time: "2026-12-30 14:20",
          },
          {
            text: "Added mock repository list fallback for offline testing",
            time: "2026-12-31 09:15",
          },
        ],
      },
      {
        id: "00002",
        title: "Ticket File Parser",
        type: "Feature",
        status: "In Progress",
        priority: "High",
        blocker: null,
        execution: { state: "Paused", agentId: "codex" },
        testResult: "9/12 passing",
        created: "2026-12-27",
        updated: "2026-12-31",
        description:
          "Parse Markdown ticket files with YAML frontmatter into structured client-side ticket objects and serialize edits back to clean Markdown.",
        acceptanceCriteria: [
          {
            text: "Parse id, title, type, status, priority, created, updated YAML fields",
            done: true,
          },
          {
            text: "Extract Description, Acceptance Criteria, Notes, and Activity sections",
            done: false,
          },
          {
            text: "Preserve unknown frontmatter keys on round-trip save",
            done: false,
          },
        ],
        notes:
          "Ensure checklist items (- [ ] / - [x]) map cleanly to boolean arrays.",
        activity: [
          {
            text: "Completed YAML frontmatter tokenizer",
            time: "2026-12-30 16:45",
          },
        ],
      },
      {
        id: "00003",
        title: "Dashboard Layout & Filter Bar",
        type: "Feature",
        status: "Closed",
        priority: "High",
        blocker: null,
        execution: { state: "Complete", agentId: "claude-code" },
        testResult: "18/18 passing",
        created: "2026-12-24",
        updated: "2026-12-30",
        description:
          "Build the main 4-column ticket board, compact search/filter/sort toolbar, and floating AI Assistant.",
        acceptanceCriteria: [
          {
            text: "Responsive 4-column status board on desktop viewports",
            done: true,
          },
          {
            text: "Single-row search, batch, status, and sort controls",
            done: true,
          },
          {
            text: "Floating AI Assistant launcher expands workspace to full width",
            done: true,
          },
        ],
        notes:
          "Aligned spacing and flat borders with the Atlassian design reference.",
        activity: [
          {
            text: "Completed responsive board and toolbar layout",
            time: "2026-12-29 11:00",
          },
          {
            text: "Verified and closed (commit 8f3a12d)",
            time: "2026-12-30 10:30",
          },
        ],
      },
      {
        id: "00004",
        title: "Ticket Editor & Detail Modal",
        type: "Feature",
        status: "To Do",
        priority: "High",
        blocker: null,
        execution: { state: "Idle", agentId: null },
        testResult: "Not run",
        created: "2026-12-28",
        updated: "2026-12-30",
        description:
          "Create a modal for viewing ticket metadata, toggling acceptance criteria checklists, editing fields inline, and deleting with confirmation.",
        acceptanceCriteria: [
          {
            text: "Clicking any ticket card opens the detail modal",
            done: false,
          },
          {
            text: "Users can check/uncheck acceptance criteria items",
            done: false,
          },
          {
            text: "Inline edit mode updates dashboard state immediately",
            done: false,
          },
        ],
        notes:
          "Keep metadata compact at the top so the description and agent execution stay prominent.",
        activity: [],
      },
      {
        id: "00005",
        title: "AI Assistant Integration",
        type: "Feature",
        status: "Done",
        priority: "Medium",
        blocker: null,
        execution: { state: "Complete", agentId: "claude-code" },
        testResult: "12/12 passing",
        created: "2026-12-27",
        updated: "2026-12-31",
        description:
          "Connect the AI Assistant so developers can ask questions about batches, blockers, and individual tickets.",
        acceptanceCriteria: [
          {
            text: "Dashboard assistant summarizes current batches and blockers",
            done: true,
          },
          {
            text: "Ticket-specific assistant receives full ticket context automatically",
            done: true,
          },
          {
            text: "Graceful fallback when inference endpoint is offline",
            done: true,
          },
        ],
        notes:
          "Currently using deterministic context-aware mock responses for V0.1.",
        activity: [
          {
            text: "Implemented workspace and ticket-scoped assistant contexts",
            time: "2026-12-30 15:10",
          },
          {
            text: "Marked Done — ready for verification",
            time: "2026-12-31 08:40",
          },
        ],
      },
      {
        id: "00006",
        title: "Coding Agent Connections",
        type: "Feature",
        status: "To Do",
        priority: "Critical",
        blocker: null,
        execution: { state: "Idle", agentId: null },
        testResult: "Not run",
        created: "2026-12-29",
        updated: "2026-12-31",
        description:
          "Support configuring Codex, Claude Code, and custom agents, then dispatching Start Task or Continue Task prompts.",
        acceptanceCriteria: [
          {
            text: "Agents modal lists supported agents and connection status",
            done: false,
          },
          {
            text: "Connected agents appear in ticket execution selector",
            done: false,
          },
          {
            text: "Start Task and Continue Task generate tailored prompts",
            done: false,
          },
        ],
        notes: "Tickets remain independent of any single coding agent.",
        activity: [],
      },
      {
        id: "00007",
        title: "Repository Synchronization",
        type: "Improvement",
        status: "In Progress",
        priority: "High",
        blocker: "Missing dependency: 00001 OAuth token refresh",
        execution: { state: "Blocked", agentId: "codex" },
        testResult: "4/9 passing",
        created: "2026-12-28",
        updated: "2026-12-30",
        description:
          "Implement two-way sync between Ticket and GitHub so external commits from coding agents automatically refresh the dashboard.",
        acceptanceCriteria: [
          {
            text: "Sync button pulls latest ticket files from selected branch",
            done: false,
          },
          {
            text: "Last synced timestamp updates in dashboard header",
            done: false,
          },
          {
            text: "Merge conflicts surface a clear resolution prompt",
            done: false,
          },
        ],
        notes:
          "Waiting on 00001 GitHub OAuth token refresh and 00002 Markdown parser completion.",
        activity: [
          {
            text: "Flagged blocker: Missing dependency (00001 OAuth token refresh)",
            time: "2026-12-30 17:05",
          },
        ],
      },
      {
        id: "00008",
        title: "API & Network Error Handling",
        type: "Technical Debt",
        status: "To Do",
        priority: "Medium",
        blocker: "User decision required: retry backoff threshold",
        execution: { state: "Idle", agentId: null },
        testResult: "Not run",
        created: "2026-12-29",
        updated: "2026-12-29",
        description:
          "Add consistent error boundaries, rate-limit backoff, and non-intrusive toast notifications for failed GitHub requests.",
        acceptanceCriteria: [
          {
            text: "Surface clear retry action on network timeout",
            done: false,
          },
          {
            text: "Log structured error context without exposing tokens",
            done: false,
          },
        ],
        notes: "Follow WCAG contrast guidelines for all error banners.",
        activity: [],
      },
      {
        id: "00009",
        title: "Frontend Workflow Testing",
        type: "Documentation",
        status: "Done",
        priority: "Low",
        blocker: null,
        execution: { state: "Complete", agentId: "codex" },
        testResult: "10/10 passing",
        created: "2026-12-25",
        updated: "2026-12-30",
        description:
          "Document and verify the end-to-end V0.1 prototype workflow across dashboard filtering, ticket creation, agent connection, and AI assistant queries.",
        acceptanceCriteria: [
          {
            text: "Verify all modals open, close via Escape, and validate inputs",
            done: true,
          },
          {
            text: "Confirm zero horizontal overflow at 1440x900 and smaller laptops",
            done: true,
          },
        ],
        notes:
          "Used as the baseline checklist for Build–Measure–Learn iteration.",
        activity: [
          {
            text: "Completed initial V0.1 verification checklist",
            time: "2026-12-30 18:00",
          },
        ],
      },
    ],
  };

  state.projects = [
    {
      id: "proj_ticket",
      name: "ticket",
      repo: "sean-pelillo/ticket",
      branch: "main",
      folder: "tickets/",
      lastSynced: "10:42 AM",
      nextTicketNum: 10,
      tickets: state.tickets,
    },
    {
      id: "proj_agent_runner",
      name: "agent-runner",
      repo: "sean-pelillo/agent-runner",
      branch: "main",
      folder: "tickets/",
      lastSynced: "Yesterday",
      nextTicketNum: 4,
      tickets: [
        {
          id: "00001",
          title: "Sandboxed Git Worktree Isolation",
          type: "Feature",
          status: "In Progress",
          blocker: null,
          execution: { state: "Running", agentId: "codex" },
          testResult: "Passing (12/12)",
          created: "2026-12-28",
          updated: "2026-12-31",
          description:
            "Run each coding agent task in an isolated temporary git worktree so concurrent tickets never collide.",
          acceptanceCriteria: [
            {
              text: "Create worktree per ticket branch on Start Task",
              done: true,
            },
            {
              text: "Clean up worktree after ticket verification",
              done: false,
            },
          ],
          notes: "Worktree creation implemented in runner/worktree.ts.",
          activity: [
            { text: "Codex started task execution", time: "2026-12-31 09:15" },
          ],
        },
        {
          id: "00002",
          title: "Stream Agent Logs to Workspace",
          type: "Feature",
          status: "To Do",
          blocker: null,
          execution: { state: "Idle", agentId: null },
          testResult: "Not run",
          created: "2026-12-29",
          updated: "2026-12-30",
          description:
            "Stream stdout/stderr lines from connected coding agents into the ticket progress notes.",
          acceptanceCriteria: [
            { text: "Buffer log lines and flush every 500ms", done: false },
          ],
          notes: "",
          activity: [{ text: "Ticket created", time: "2026-12-29 14:10" }],
        },
        {
          id: "00003",
          title: "Timeout & Graceful Abort",
          type: "Improvement",
          status: "Done",
          blocker: null,
          execution: { state: "Complete", agentId: "claude-code" },
          testResult: "Passing (8/8)",
          created: "2026-12-26",
          updated: "2026-12-30",
          description:
            "Send SIGTERM before SIGKILL when an agent run exceeds its configured execution timeout.",
          acceptanceCriteria: [
            {
              text: "Save partial progress notes before terminating",
              done: true,
            },
          ],
          notes: "Verified with simulated hung process test.",
          activity: [
            {
              text: "Claude Code completed implementation",
              time: "2026-12-30 16:40",
            },
          ],
        },
      ],
    },
    {
      id: "proj_docs_site",
      name: "docs-site",
      repo: "sean-pelillo/docs-site",
      branch: "develop",
      folder: ".tickets/",
      lastSynced: "2 days ago",
      nextTicketNum: 3,
      tickets: [
        {
          id: "00001",
          title: "Quickstart Guide for ticketConfig",
          type: "Documentation",
          status: "To Do",
          blocker: null,
          execution: { state: "Idle", agentId: null },
          testResult: "Not run",
          created: "2026-12-27",
          updated: "2026-12-29",
          description:
            "Write a 5-minute quickstart covering GitHub repo connection, ticket folder setup, and agent pairing.",
          acceptanceCriteria: [
            {
              text: "Include sample Markdown ticket with YAML frontmatter",
              done: false,
            },
          ],
          notes: "",
          activity: [{ text: "Ticket created", time: "2026-12-27 11:00" }],
        },
        {
          id: "00002",
          title: "Lifecycle Status Reference",
          type: "Documentation",
          status: "Closed",
          blocker: null,
          execution: { state: "Complete", agentId: "claude-code" },
          testResult: "Passing",
          created: "2026-12-24",
          updated: "2026-12-28",
          description:
            "Document the four AI-native ticket statuses: To Do, In Progress, Done, and Closed.",
          acceptanceCriteria: [
            { text: "Publish status transition table", done: true },
          ],
          notes: "Merged to develop.",
          activity: [{ text: "Verified and closed", time: "2026-12-28 15:20" }],
        },
      ],
    },
  ];

  // Initialize objective-based batches for mock projects
  const batchOneTickets = new Set(["00001", "00002", "00007"]);
  const batchTwoTickets = new Set(["00003", "00005"]);
  state.tickets.forEach((t) => {
    if (batchOneTickets.has(t.id)) t.batchId = "batch_001";
    else if (batchTwoTickets.has(t.id)) t.batchId = "batch_002";
    else t.batchId = null;
  });
  state.projects.forEach((p) => {
    if (p.id === "proj_ticket") {
      p.batches = [
        {
          id: "batch_001",
          code: "001",
          name: "Auth & GitHub Sync",
          description: "OAuth flow, repository sync, and ticket file parsing",
        },
        {
          id: "batch_002",
          code: "002",
          name: "Workspace & AI Assistant",
          description: "Core dashboard layout, filter bar, and AI inference",
        },
      ];
      p.nextBatchNum = 3;
    } else {
      p.batches = [];
      p.nextBatchNum = 1;
      p.tickets.forEach((t) => {
        t.batchId = null;
      });
    }
  });
  return {
    ...state,
    projects: /** @type {import('./types').Project[]} */ (state.projects),
    tickets: /** @type {import('./types').Ticket[]} */ (state.tickets),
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
    step: "",
    error: "",
    /** @type {{text:string,done:boolean}[]} */ criteria: [],
    assistant: false,
    projectId: "",
    batchId: "",
    confirm: /** @type {{kind:string,id:string}|null} */ (null),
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
    return state.projects.find((p) => p.id === state.activeProjectId);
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
      : "sean-pelillo/ticket";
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
