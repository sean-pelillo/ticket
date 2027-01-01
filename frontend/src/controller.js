import { createElement } from "react";
/* global document, window, navigator, setTimeout, clearTimeout, requestAnimationFrame */
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Board, ProjectsGrid } from "./grids";
export function start() {
  const board = createRoot(document.getElementById("ticketGrid"));
  const projects = createRoot(document.getElementById("projectsGrid"));
  let revision = 0;
  // Initial Mock Data
  // -----------------------------------------------------------------------
  const state = {
    activeView: "tickets",
    selectedBatchId: "batch_001",
    batchSearchQuery: "",
    activeProjectId: "proj_ticket",
    detailProjectId: null,
    selectedTicketIds: [],
    editingBatchId: null,
    expandedBatchIds: {},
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
      password: "",
    },
    onboarding: {
      collapsed: false,
      dismissed: false,
      activeStepId: null,
      steps: {
        account: false,
        github: false,
        repo: false,
        folder: false,
        agent: false,
        ticket: false,
      },
    },
    ticketAssistantOpen: false,
    ticketChats: {},
    nextTicketNum: 10,
    activeTicketId: null,
    executeMode: "start",
    editingAgentId: null,
    confirmCallback: null,
    createDraftAc: [],
    editDraftAc: [],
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

  function nextProjectTicketId() {
    const proj = getActiveProject();
    if (proj) {
      const num = proj.nextTicketNum || proj.tickets.length + 1;
      proj.nextTicketNum = num + 1;
      state.nextTicketNum = proj.nextTicketNum;
      return String(num).padStart(5, "0");
    }
    return String(state.nextTicketNum++).padStart(5, "0");
  }

  function nextProjectBatchCode(proj) {
    const num =
      proj.nextBatchNum || (proj.batches ? proj.batches.length : 0) + 1;
    proj.nextBatchNum = num + 1;
    return String(num).padStart(3, "0");
  }

  // -----------------------------------------------------------------------
  // Helpers
  // -----------------------------------------------------------------------
  const $ = (id) => document.getElementById(id);

  function todayStr() {
    return "2026-12-31";
  }

  function nowTimeStr() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${todayStr()} ${hh}:${mm}`;
  }

  function statusClass(status) {
    return "status-" + status.toLowerCase().replace(/\s+/g, "-");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(message, type = "info") {
    const container = $("toastContainer");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${escapeHtml(message)}</span><button type="button" class="toast-close" aria-label="Dismiss">&times;</button>`;
    toast
      .querySelector(".toast-close")
      .addEventListener("click", () => toast.remove());
    container.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 4200);
  }

  // -----------------------------------------------------------------------
  // Modal Management
  // -----------------------------------------------------------------------
  const modalOrder = [
    "confirmModalBackdrop",
    "authModalBackdrop",
    "batchModalBackdrop",
    "projectDetailBackdrop",
    "connectProjectBackdrop",
    "agentsModalBackdrop",
    "settingsModalBackdrop",
    "createTicketBackdrop",
    "githubModalBackdrop",
    "ticketDetailBackdrop",
  ];

  function openModal(id) {
    $(id).classList.add("open");
  }

  function closeModal(id) {
    $(id).classList.remove("open");
    if (id === "ticketDetailBackdrop") {
      $("detailMoreMenu").classList.remove("open");
    }
  }

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () =>
      closeModal(btn.getAttribute("data-close")),
    );
  });

  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal(backdrop.id);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      for (const id of modalOrder) {
        if ($(id).classList.contains("open")) {
          closeModal(id);
          break;
        }
      }
    }
  });

  // -----------------------------------------------------------------------
  // Render Header & Dashboard Meta
  // -----------------------------------------------------------------------
  function renderHeaderAndMeta() {
    const connectedAgentsCount = state.agents.filter((a) => a.connected).length;
    if ($("headerAgentCount"))
      $("headerAgentCount").textContent = connectedAgentsCount;

    const activeProj = state.projects.find(
      (p) => p.id === state.activeProjectId,
    );
    const repoShortName = activeProj
      ? activeProj.name
      : state.github.repo.split("/").pop() || "ticket";
    $("dashboardProjectTitle").textContent = repoShortName;

    const ghBtn = $("headerGithubBtn");
    if (state.github.connected) {
      ghBtn.classList.add("connected-repo-pill");
      $("headerGithubLabel").textContent =
        `${state.github.repo} (${state.github.branch})`;
    } else {
      ghBtn.classList.remove("connected-repo-pill");
      $("headerGithubLabel").textContent = "Connect GitHub";
    }

    $("lastSyncedLabel").textContent = state.github.lastSynced
      ? `Last synced: ${state.github.lastSynced}`
      : "Last synced: Never";

    const profileBtn = $("headerProfileBtn");
    if (profileBtn) {
      profileBtn.classList.toggle(
        "is-signed-in",
        Boolean(state.account.loggedIn),
      );
      profileBtn.setAttribute(
        "data-tooltip",
        state.account.loggedIn
          ? `Signed in: ${state.account.name || state.account.email}`
          : "Sign in / Account",
      );
    }
  }

  // -----------------------------------------------------------------------
  // Render 4-Column Status Board & Searchable Batch Selector
  // -----------------------------------------------------------------------
  function getProjectBatches() {
    const proj = getActiveProject();
    return proj && Array.isArray(proj.batches) ? proj.batches : [];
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

  function setBatchPopoverOpen(open) {
    const pop = $("batchSelectorPopover");
    const btn = $("batchSelectorBtn");
    pop.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    if (open) {
      state.batchSearchQuery = "";
      $("batchSearchInput").value = "";
      $("batchSearchWrap").classList.remove("expanded");
      renderBatchOptions();
    }
  }

  function renderBatchOptions() {
    const listEl = $("batchOptionsList");
    const batches = getProjectBatches()
      .slice()
      .sort((a, b) => (a.code || "").localeCompare(b.code || ""));
    const validBatchIds = new Set(batches.map((b) => b.id));
    const unbatchedCount = state.tickets.filter(
      (t) => !t.batchId || !validBatchIds.has(t.batchId),
    ).length;
    const q = state.batchSearchQuery.trim().toLowerCase();

    const options = [];
    if (!q || "all tickets".includes(q)) {
      options.push({
        id: "all",
        name: "All Tickets",
        meta: `${state.tickets.length} ${state.tickets.length === 1 ? "ticket" : "tickets"}`,
      });
    }
    if (!q || "unbatched".includes(q)) {
      options.push({
        id: "unbatched",
        name: "Unbatched",
        meta: `${unbatchedCount} ${unbatchedCount === 1 ? "ticket" : "tickets"}`,
      });
    }

    batches.forEach((b) => {
      const label = formatBatchLabel(b);
      const hay = `${label} ${b.description || ""}`.toLowerCase();
      if (!q || hay.includes(q)) {
        const count = state.tickets.filter((t) => t.batchId === b.id).length;
        const lockInfo = getBatchLockInfo(b);
        const completed = isBatchCompleted(b);
        const tag = completed ? " · Done" : lockInfo.locked ? " · Locked" : "";
        options.push({
          id: b.id,
          name: label,
          meta: `${count} ${count === 1 ? "ticket" : "tickets"}${tag}`,
        });
      }
    });

    if (options.length === 0) {
      listEl.innerHTML = `<div style="padding:10px; font-size:12px; color:var(--text-subtle); text-align:center;">No matching batches</div>`;
      return;
    }

    listEl.innerHTML = options
      .map(
        (opt) => `
          <button type="button" class="batch-option-btn ${state.selectedBatchId === opt.id ? "active" : ""}" data-batch-option="${escapeHtml(opt.id)}" role="option" aria-selected="${state.selectedBatchId === opt.id}">
            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(opt.name)}</span>
            <span class="batch-option-meta">${escapeHtml(opt.meta)}</span>
          </button>
        `,
      )
      .join("");

    listEl.querySelectorAll("[data-batch-option]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.getAttribute("data-batch-option");
        state.selectedBatchId = id;
        state.selectedTicketIds = [];
        setBatchPopoverOpen(false);
        renderTicketGrid();
      });
    });
  }

  function renderBatchBar() {
    const batches = getProjectBatches();
    const validBatchIds = new Set(batches.map((b) => b.id));
    const selectedBatch = getSelectedBatch();
    if (
      state.selectedBatchId !== "all" &&
      state.selectedBatchId !== "unbatched" &&
      !selectedBatch
    ) {
      state.selectedBatchId = getDefaultBatchIdForProject();
    }

    const activeBatch = getSelectedBatch();
    let labelText = "All Tickets";
    if (state.selectedBatchId === "unbatched") {
      labelText = "Unbatched";
    } else if (activeBatch) {
      labelText = formatBatchLabel(activeBatch);
    }
    $("batchSelectorLabel").textContent = labelText;

    const scopeTickets = activeBatch
      ? state.tickets.filter((t) => t.batchId === activeBatch.id)
      : state.selectedBatchId === "unbatched"
        ? state.tickets.filter(
            (t) => !t.batchId || !validBatchIds.has(t.batchId),
          )
        : state.tickets;
    const total = scopeTickets.length;
    const closed = scopeTickets.filter((t) => t.status === "Closed").length;
    const pct = total > 0 ? Math.round((closed / total) * 100) : 0;

    $("batchProgressFill").style.width = `${pct}%`;
    $("batchProgressText").textContent = `${closed} / ${total} closed`;

    const lockBanner = $("batchLockBanner");
    const lockInfo = activeBatch
      ? getBatchLockInfo(activeBatch)
      : { locked: false, blockingBatch: null };
    if (lockInfo.locked && lockInfo.blockingBatch) {
      $("batchLockBannerText").textContent =
        `${formatBatchLabel(activeBatch)} cannot start until ${formatBatchLabel(lockInfo.blockingBatch)} is completed.`;
      $("batchLockJumpBtn").setAttribute(
        "data-jump-batch",
        lockInfo.blockingBatch.id,
      );
      lockBanner.style.display = "flex";
    } else {
      lockBanner.style.display = "none";
    }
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

  let dropAnimTimer1 = null;
  let dropAnimTimer2 = null;
  let dropAnimTimer3 = null;

  function triggerDropPlacementAnimation(tid) {
    if (dropAnimTimer1) clearTimeout(dropAnimTimer1);
    if (dropAnimTimer2) clearTimeout(dropAnimTimer2);
    if (dropAnimTimer3) clearTimeout(dropAnimTimer3);

    const badge = document.querySelector(`[data-drop-badge="${tid}"]`);
    if (!badge) return;

    dropAnimTimer1 = setTimeout(() => {
      const currentBadge = document.querySelector(`[data-drop-badge="${tid}"]`);
      if (!currentBadge) return;
      currentBadge.innerHTML = `
            <span class="drop-check-circle" aria-label="Placed">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </span>
          `;
      dropAnimTimer2 = setTimeout(() => {
        const fadeBadge = document.querySelector(`[data-drop-badge="${tid}"]`);
        if (fadeBadge) fadeBadge.classList.add("fading");
        dropAnimTimer3 = setTimeout(() => {
          const doneBadge = document.querySelector(
            `[data-drop-badge="${tid}"]`,
          );
          if (doneBadge) doneBadge.remove();
          if (state.justDroppedTicketId === tid) {
            state.justDroppedTicketId = null;
          }
        }, 220);
      }, 750);
    }, 320);
  }

  function renderTicketGrid() {
    renderBatchBar();
    const grid = $("ticketGrid");
    const list = getFilteredTickets();
    const batch = getSelectedBatch();
    $("ticketCountLabel").textContent =
      list.length + " " + (list.length === 1 ? "ticket" : "tickets");
    // Replace the grid on refresh so each drag listener binds exactly once.
    flushSync(() =>
      board.render(
        createElement(Board, {
          revision: ++revision,
          list,
          dropped: state.justDroppedTicketId,
          search: !!state.filters.search.trim(),
          batch: batch && formatBatchLabel(batch),
          clear: () => {
            state.filters.search = "";
            $("searchInput").value = "";
            $("dashboardSearchWrap").classList.remove("expanded");
            renderTicketGrid();
          },
          backlog: () => setActiveView("backlog"),
        }),
      ),
    );
    if (state.justDroppedTicketId) {
      triggerDropPlacementAnimation(state.justDroppedTicketId);
    }

    let draggedTicketId = null;

    function clearDropIndicators() {
      grid
        .querySelectorAll(".drop-indicator-line")
        .forEach((el) => el.remove());
      grid
        .querySelectorAll(".board-column.drag-over")
        .forEach((c) => c.classList.remove("drag-over"));
    }

    grid.querySelectorAll(".ticket-card").forEach((card) => {
      const tid = card.getAttribute("data-ticket-id");
      card.addEventListener("click", () => openTicketDetail(tid));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openTicketDetail(tid);
        }
      });
      card.addEventListener("dragstart", (e) => {
        draggedTicketId = tid;
        card.classList.add("is-dragging");
        const tObj = state.tickets.find((item) => item.id === tid);
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", tid);
          if (tObj && typeof e.dataTransfer.setDragImage === "function") {
            const ghost = document.createElement("div");
            ghost.className = "drag-ghost-card";
            ghost.textContent = `${tObj.id} | ${tObj.title}`;
            document.body.appendChild(ghost);
            e.dataTransfer.setDragImage(ghost, 24, 18);
            requestAnimationFrame(() => ghost.remove());
          }
        }
      });
      card.addEventListener("dragend", () => {
        draggedTicketId = null;
        card.classList.remove("is-dragging");
        clearDropIndicators();
      });
    });

    grid.querySelectorAll(".board-column").forEach((col) => {
      const targetStatus = col.getAttribute("data-status-col");
      const cardsWrap = col.querySelector(".board-column-cards");

      col.addEventListener("dragover", (e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = "move";

        grid.querySelectorAll(".board-column.drag-over").forEach((c) => {
          if (c !== col) {
            c.classList.remove("drag-over");
            c.querySelectorAll(".drop-indicator-line").forEach((el) =>
              el.remove(),
            );
          }
        });
        col.classList.add("drag-over");

        if (!cardsWrap) return;
        cardsWrap
          .querySelectorAll(".drop-indicator-line")
          .forEach((el) => el.remove());

        const cards = Array.from(
          cardsWrap.querySelectorAll(".ticket-card:not(.is-dragging)"),
        );
        let insertBeforeCard = null;
        let insertIndex = cards.length;

        for (let i = 0; i < cards.length; i += 1) {
          const rect = cards[i].getBoundingClientRect();
          const midY = rect.top + rect.height / 2;
          if (e.clientY < midY) {
            insertBeforeCard = cards[i];
            insertIndex = i;
            break;
          }
        }

        col.dataset.dropIndex = String(insertIndex);
        const indicator = document.createElement("div");
        indicator.className = "drop-indicator-line";
        if (insertBeforeCard) {
          cardsWrap.insertBefore(indicator, insertBeforeCard);
        } else {
          cardsWrap.appendChild(indicator);
        }
      });

      col.addEventListener("dragleave", (e) => {
        if (!col.contains(e.relatedTarget)) {
          col.classList.remove("drag-over");
          col
            .querySelectorAll(".drop-indicator-line")
            .forEach((el) => el.remove());
        }
      });

      col.addEventListener("drop", (e) => {
        e.preventDefault();
        const rawIdx = col.dataset.dropIndex;
        clearDropIndicators();

        const tid =
          (e.dataTransfer && e.dataTransfer.getData("text/plain")) ||
          draggedTicketId;
        if (!tid) return;
        const t = state.tickets.find((item) => item.id === tid);
        if (!t) return;

        const statusChanged = t.status !== targetStatus;
        if (statusChanged && targetStatus !== "To Do" && t.batchId) {
          const ticketBatch = getProjectBatches().find(
            (b) => b.id === t.batchId,
          );
          const lockInfo = ticketBatch
            ? getBatchLockInfo(ticketBatch)
            : { locked: false, blockingBatch: null };
          if (lockInfo.locked && lockInfo.blockingBatch) {
            showToast(
              `Cannot start ${formatBatchLabel(ticketBatch)} until ${formatBatchLabel(lockInfo.blockingBatch)} is completed.`,
              "error",
            );
            return;
          }
        }

        const targetColTickets = getFilteredTickets().filter(
          (item) => item.status === targetStatus && item.id !== tid,
        );
        const parsedIdx =
          rawIdx !== undefined && rawIdx !== ""
            ? Number(rawIdx)
            : targetColTickets.length;
        const clampedIdx = Math.max(
          0,
          Math.min(
            targetColTickets.length,
            Number.isNaN(parsedIdx) ? targetColTickets.length : parsedIdx,
          ),
        );

        t.status = targetStatus;
        targetColTickets.splice(clampedIdx, 0, t);
        targetColTickets.forEach((item, idx) => {
          item.order = idx;
        });

        if (statusChanged) {
          t.updated = todayStr();
          t.activity.push({
            text: `Moved to ${targetStatus}`,
            time: nowTimeStr(),
          });
        }

        state.justDroppedTicketId = tid;
        renderTicketGrid();
        if (state.activeView === "backlog") renderBacklogView();
        showToast(
          statusChanged
            ? `${t.id} moved to ${targetStatus}.`
            : `${t.id} reordered in ${targetStatus}.`,
          "success",
        );
      });
    });
  }

  function setupExpandableSearch(wrapId, inputId) {
    const wrap = $(wrapId);
    const input = $(inputId);
    if (!wrap || !input) return;

    wrap.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!wrap.classList.contains("expanded")) {
        wrap.classList.add("expanded");
      }
      setTimeout(() => input.focus(), 40);
    });

    input.addEventListener("blur", () => {
      if (input.value.trim() === "") {
        wrap.classList.remove("expanded");
      }
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && input.value.trim() === "") {
        wrap.classList.remove("expanded");
        input.blur();
      }
    });
  }

  setupExpandableSearch("dashboardSearchWrap", "searchInput");
  setupExpandableSearch("batchSearchWrap", "batchSearchInput");

  // Batch selector popover listeners
  $("batchSelectorBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = $("batchSelectorPopover").classList.contains("open");
    setBatchPopoverOpen(!isOpen);
  });

  $("batchLockJumpBtn").addEventListener("click", () => {
    const jumpId = $("batchLockJumpBtn").getAttribute("data-jump-batch");
    if (jumpId) {
      state.selectedBatchId = jumpId;
      renderTicketGrid();
    }
  });

  $("batchSelectorPopover").addEventListener("click", (e) => {
    e.stopPropagation();
  });

  $("batchSearchInput").addEventListener("input", (e) => {
    state.batchSearchQuery = e.target.value;
    renderBatchOptions();
  });

  // Filter listeners
  $("searchInput").addEventListener("input", (e) => {
    state.filters.search = e.target.value;
    renderTicketGrid();
  });

  // -----------------------------------------------------------------------
  // Sync Button
  // -----------------------------------------------------------------------
  $("syncBtn").addEventListener("click", () => {
    const btn = $("syncBtn");
    const icon = $("syncIcon");
    const label = $("syncBtnLabel");
    btn.disabled = true;
    icon.classList.add("spin");
    label.textContent = "Syncing...";

    setTimeout(() => {
      btn.disabled = false;
      icon.classList.remove("spin");
      label.textContent = "Sync";
      const d = new Date();
      state.github.lastSynced = d.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      renderHeaderAndMeta();
      showToast(
        `Repository ${state.github.connected ? state.github.repo : "workspace"} synchronized (simulated).`,
        "success",
      );
    }, 650);
  });

  // -----------------------------------------------------------------------
  // GitHub Connection & Switch Project Modal
  // -----------------------------------------------------------------------
  function renderGithubModal() {
    const banner = $("githubAuthBanner");
    const statusText = $("githubAuthStatusText");
    const subText = $("githubAuthSubtext");
    const authBtn = $("githubAuthBtn");
    const disconnectBtn = $("githubDisconnectBtn");
    const confirmBtn = $("githubConnectConfirmBtn");
    const infoSec = $("githubCurrentInfoSection");
    const formSec = $("githubConnectFormSection");

    if (state.github.authenticated) {
      banner.className = "info-banner success";
      statusText.textContent = `Authenticated as ${state.github.account}`;
      subText.textContent = "Mock GitHub session active.";
      authBtn.textContent = "Authenticated ✓";
      authBtn.disabled = true;
    } else {
      banner.className = "info-banner";
      statusText.textContent = "Not connected";
      subText.textContent = "Authenticate to select a repository and branch.";
      authBtn.textContent = "Connect GitHub account";
      authBtn.disabled = false;
    }

    if (state.github.connected) {
      infoSec.style.display = "flex";
      formSec.style.display = "none";
      confirmBtn.style.display = "none";
      disconnectBtn.style.display = "inline-flex";

      $("ghInfoRepo").textContent = state.github.repo;
      $("ghInfoBranch").textContent = state.github.branch;
      $("ghInfoFolder").textContent = state.github.folder;
      $("ghInfoSynced").textContent = state.github.lastSynced || "Never";

      const switchSel = $("githubSwitchProjectSelect");
      switchSel.innerHTML = state.projects
        .map(
          (p) =>
            `<option value="${escapeHtml(p.id)}" ${p.id === state.activeProjectId ? "selected" : ""}>${escapeHtml(p.repo)} (${escapeHtml(p.branch)})</option>`,
        )
        .join("");
    } else {
      infoSec.style.display = "none";
      formSec.style.display = "flex";
      confirmBtn.style.display = "inline-flex";
      disconnectBtn.style.display = "none";
      confirmBtn.textContent = "Connect Repository";

      $("githubRepoSelect").value = state.github.repo;
      $("githubBranchSelect").value = state.github.branch;
      $("githubFolderInput").value = state.github.folder;
    }
  }

  $("headerGithubBtn").addEventListener("click", () => {
    renderGithubModal();
    openModal("githubModalBackdrop");
  });

  $("githubAuthBtn").addEventListener("click", () => {
    state.github.authenticated = true;
    completeOnboardingStep("github");
    renderGithubModal();
    showToast(`Connected GitHub account ${state.github.account} (simulated).`);
  });

  $("githubSwitchProjectBtn").addEventListener("click", () => {
    const targetId = $("githubSwitchProjectSelect").value;
    closeModal("githubModalBackdrop");
    switchToProject(targetId);
  });

  $("githubConnectConfirmBtn").addEventListener("click", () => {
    if (!state.github.authenticated) {
      state.github.authenticated = true;
    }
    const selectedRepo = $("githubRepoSelect").value;
    const selectedBranch = $("githubBranchSelect").value;
    let folder = $("githubFolderInput").value.trim() || "tickets/";
    if (!folder.endsWith("/")) folder += "/";

    const existingProj = state.projects.find((p) => p.repo === selectedRepo);
    if (existingProj) {
      existingProj.branch = selectedBranch;
      existingProj.folder = folder;
      existingProj.lastSynced = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      switchToProject(existingProj.id, true);
    } else {
      state.github.connected = true;
      state.github.repo = selectedRepo;
      state.github.branch = selectedBranch;
      state.github.folder = folder;
      state.settings.defaultFolder = folder;
      if (!state.github.lastSynced) {
        state.github.lastSynced = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
      }
      renderHeaderAndMeta();
    }

    completeOnboardingStep("github");
    completeOnboardingStep("repo");
    completeOnboardingStep("folder");
    closeModal("githubModalBackdrop");
    showToast(
      `Connected to ${state.github.repo} (${state.github.branch}).`,
      "success",
    );
  });

  $("githubDisconnectBtn").addEventListener("click", () => {
    state.github.connected = false;
    state.github.authenticated = false;
    renderHeaderAndMeta();
    closeModal("githubModalBackdrop");
    showToast("Disconnected from GitHub repository (simulated).");
  });

  // -----------------------------------------------------------------------
  // Create Ticket Modal
  // -----------------------------------------------------------------------
  function renderCreateAcList() {
    const container = $("createAcList");
    container.innerHTML = state.createDraftAc
      .map(
        (item, idx) => `
          <div class="ac-item">
            <span>${escapeHtml(item)}</span>
            <button type="button" class="btn btn-subtle btn-sm" data-remove-ac="${idx}" aria-label="Remove item">✕</button>
          </div>
        `,
      )
      .join("");
    container.querySelectorAll("[data-remove-ac]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.createDraftAc.splice(
          Number(btn.getAttribute("data-remove-ac")),
          1,
        );
        renderCreateAcList();
      });
    });
  }

  function openCreateTicketModal() {
    $("newTicketPreviewId").textContent =
      `TK-${String(state.nextTicketNum).padStart(3, "0")}`;
    $("createTicketForm").reset();
    $("createTitleError").classList.remove("visible");
    $("createDescError").classList.remove("visible");
    state.createDraftAc = [];
    renderCreateAcList();
    openModal("createTicketBackdrop");
    setTimeout(() => $("createTitleInput").focus(), 40);
  }

  $("newTicketBtn").addEventListener("click", openCreateTicketModal);

  $("addCreateAcBtn").addEventListener("click", () => {
    const val = $("createAcInput").value.trim();
    if (!val) return;
    state.createDraftAc.push(val);
    $("createAcInput").value = "";
    renderCreateAcList();
  });

  $("createAcInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      $("addCreateAcBtn").click();
    }
  });

  $("createTicketForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = $("createTitleInput").value.trim();
    const desc = $("createDescInput").value.trim();
    let valid = true;

    if (!title) {
      $("createTitleError").classList.add("visible");
      valid = false;
    } else {
      $("createTitleError").classList.remove("visible");
    }

    if (!desc) {
      $("createDescError").classList.add("visible");
      valid = false;
    } else {
      $("createDescError").classList.remove("visible");
    }

    if (!valid) return;

    const id = nextProjectTicketId();
    const selectedBatch =
      state.activeView === "tickets" ? getSelectedBatch() : null;
    const batchId = selectedBatch ? selectedBatch.id : null;
    const newTicket = {
      id,
      title,
      description: desc,
      type: $("createTypeSelect").value,
      status: $("createStatusSelect").value,
      batchId,
      blocker: null,
      execution: { state: "Idle", agentId: null },
      testResult: "Not run",
      created: todayStr(),
      updated: todayStr(),
      acceptanceCriteria: state.createDraftAc.map((text) => ({
        text,
        done: false,
      })),
      notes: "",
      activity: [
        {
          text: selectedBatch
            ? `Ticket created in ${formatBatchLabel(selectedBatch)}`
            : "Ticket created in Backlog (Unbatched)",
          time: nowTimeStr(),
        },
      ],
    };

    state.tickets.unshift(newTicket);
    completeOnboardingStep("ticket");
    renderTicketGrid();
    if (state.activeView === "backlog") {
      renderBacklogView();
    }
    closeModal("createTicketBackdrop");
    showToast(`Created ticket ${formatTicketLabel(newTicket)}`, "success");
  });

  // -----------------------------------------------------------------------
  // Ticket Detail & Execution Modal
  // -----------------------------------------------------------------------
  function getActiveTicket() {
    return state.tickets.find((t) => t.id === state.activeTicketId);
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

  function renderExecutionSection(ticket) {
    const connectedAgents = state.agents.filter((a) => a.connected);
    const lockedBox = $("executeBatchLockedBox");
    const noAgentsBox = $("executeNoAgentsBox");
    const controlsBox = $("executeControlsBox");
    const select = $("executeAgentSelect");

    $("executeActionTitle").textContent =
      state.executeMode === "continue" ? "Continue Task" : "Start Task";

    const ticketBatch = ticket.batchId
      ? getProjectBatches().find((b) => b.id === ticket.batchId)
      : null;
    const lockInfo = ticketBatch
      ? getBatchLockInfo(ticketBatch)
      : { locked: false, blockingBatch: null };
    if (lockInfo.locked && lockInfo.blockingBatch) {
      lockedBox.textContent = `Locked: Complete ${formatBatchLabel(lockInfo.blockingBatch)} before starting ${formatBatchLabel(ticketBatch)}.`;
      lockedBox.style.display = "flex";
      noAgentsBox.style.display = "none";
      controlsBox.style.display = "none";
      return;
    }
    lockedBox.style.display = "none";

    if (connectedAgents.length === 0) {
      noAgentsBox.style.display = "flex";
      controlsBox.style.display = "none";
      return;
    }

    noAgentsBox.style.display = "none";
    controlsBox.style.display = "flex";

    const prevVal = select.value;
    select.innerHTML = connectedAgents
      .map(
        (a) =>
          `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)} (${escapeHtml(a.method)})</option>`,
      )
      .join("");
    if (connectedAgents.some((a) => a.id === prevVal)) {
      select.value = prevVal;
    } else if (
      ticket.execution &&
      ticket.execution.agentId &&
      connectedAgents.some((a) => a.id === ticket.execution.agentId)
    ) {
      select.value = ticket.execution.agentId;
    } else if (
      state.settings.defaultAgentId &&
      connectedAgents.some((a) => a.id === state.settings.defaultAgentId)
    ) {
      select.value = state.settings.defaultAgentId;
    }

    $("modeStartBtn").classList.toggle("active", state.executeMode === "start");
    $("modeContinueBtn").classList.toggle(
      "active",
      state.executeMode === "continue",
    );
    $("executePromptTextarea").value = generateExecutionPrompt(
      ticket,
      state.executeMode,
    );
  }

  function renderTicketDetail() {
    const t = getActiveTicket();
    if (!t) return;

    $("detailViewBody").style.display = "flex";
    $("detailEditBody").style.display = "none";
    $("detailEditBtn").style.display = "inline-flex";

    $("detailTicketId").textContent = `${t.id} |`;
    $("detailTicketTitle").textContent = t.title;
    const badge = $("detailStatusBadge");
    badge.className = `status-badge ${statusClass(t.status)}`;
    badge.textContent = t.status;

    // Execution badge (only when active and not Closed)
    const execBadge = $("detailExecBadge");
    if (t.execution && t.execution.state !== "Idle" && t.status !== "Closed") {
      const agentObj = state.agents.find((a) => a.id === t.execution.agentId);
      const agentLabel = agentObj ? ` · ${agentObj.name}` : "";
      execBadge.className = `exec-pill exec-${t.execution.state.toLowerCase()}`;
      execBadge.textContent = `Agent: ${t.execution.state}${agentLabel}`;
      execBadge.style.display = "inline-flex";
    } else {
      execBadge.style.display = "none";
    }

    // Independent blocker banner (only when blocker exists)
    const blockerBanner = $("detailBlockerBanner");
    if (t.blocker) {
      $("detailBlockerText").textContent = t.blocker;
      blockerBanner.style.display = "flex";
      $("detailAddBlockerMenuBtn").textContent = "Update Blocker";
    } else {
      blockerBanner.style.display = "none";
      $("detailAddBlockerMenuBtn").textContent = "Flag Blocker";
    }

    const batches = getProjectBatches();
    const detailBatchSel = $("detailBatchSelect");
    detailBatchSel.innerHTML =
      `<option value="">Unbatched</option>` +
      batches
        .map(
          (b) =>
            `<option value="${escapeHtml(b.id)}">${escapeHtml(formatBatchLabel(b))}</option>`,
        )
        .join("");
    detailBatchSel.value =
      t.batchId && batches.some((b) => b.id === t.batchId) ? t.batchId : "";

    $("detailStatusSelect").value = t.status;
    $("detailTypeVal").textContent = t.type;
    $("detailRepoVal").textContent = state.github.connected
      ? state.github.repo
      : "sean-pelillo/ticket (mock)";
    $("detailFilePathVal").textContent = `${state.github.folder}${t.id}.md`;
    $("detailDatesVal").textContent = t.updated;
    $("detailDescVal").textContent = t.description;
    $("detailNotesVal").textContent = t.notes || "No progress notes yet.";

    // Acceptance Criteria
    const acList = $("detailAcList");
    if (t.acceptanceCriteria.length === 0) {
      acList.innerHTML = `<span style="font-size:13px; color:var(--text-subtle);">No acceptance criteria defined.</span>`;
    } else {
      acList.innerHTML = t.acceptanceCriteria
        .map(
          (ac, idx) => `
            <label class="ac-check-label ${ac.done ? "checked" : ""}">
              <input type="checkbox" ${ac.done ? "checked" : ""} data-toggle-ac="${idx}" />
              <span>${escapeHtml(ac.text)}</span>
            </label>
          `,
        )
        .join("");
      acList.querySelectorAll("[data-toggle-ac]").forEach((cb) => {
        cb.addEventListener("change", () => {
          const i = Number(cb.getAttribute("data-toggle-ac"));
          t.acceptanceCriteria[i].done = cb.checked;
          t.updated = todayStr();
          renderTicketDetail();
          renderTicketGrid();
          if (state.activeView === "backlog") renderBacklogView();
        });
      });
    }

    // Activity
    const actList = $("detailActivityList");
    if (t.activity.length === 0) {
      actList.innerHTML = `<span style="font-size:13px; color:var(--text-subtle);">No activity recorded yet.</span>`;
    } else {
      actList.innerHTML = t.activity
        .slice()
        .reverse()
        .map(
          (act) => `
            <div class="activity-item">
              <span>${escapeHtml(act.text)}</span>
              <span class="activity-time">${escapeHtml(act.time)}</span>
            </div>
          `,
        )
        .join("");
    }

    // Progressive disclosure by ticket lifecycle status
    const verifySection = $("detailVerifySection");
    const closedSummary = $("detailClosedSummary");
    const executeSection = $("executeAgentSection");

    if (t.status === "Done") {
      verifySection.style.display = "flex";
      closedSummary.style.display = "none";
      executeSection.style.display = "none";

      const totalAc = t.acceptanceCriteria.length;
      const metAc = t.acceptanceCriteria.filter((ac) => ac.done).length;
      $("verifyAcStat").textContent = `${metAc} / ${totalAc} met`;
      $("verifyTestsStat").textContent = t.testResult || "Not run";
      $("verifyBlockerStat").textContent = t.blocker
        ? t.blocker
        : "Ready · None";
      $("verifyCommitCheck").checked = false;
      $("verifyCloseBtn").disabled = true;
    } else if (t.status === "Closed") {
      verifySection.style.display = "none";
      closedSummary.style.display = "flex";
      executeSection.style.display = "none";
    } else {
      verifySection.style.display = "none";
      closedSummary.style.display = "none";
      executeSection.style.display = "flex";
      renderExecutionSection(t);
    }

    if (state.ticketAssistantOpen) {
      renderTicketAssistantMessages(t);
    }
  }

  function openTicketDetail(id) {
    state.activeTicketId = id;
    state.ticketAssistantOpen = false;
    const t = getActiveTicket();
    state.executeMode = t && t.status === "In Progress" ? "continue" : "start";
    $("ticketDetailModal").classList.remove("with-assistant");
    if ($("toggleTicketAssistantBtn"))
      $("toggleTicketAssistantBtn").setAttribute("aria-expanded", "false");
    renderTicketDetail();
    openModal("ticketDetailBackdrop");
  }

  // Quick status change in detail modal
  $("detailStatusSelect").addEventListener("change", (e) => {
    const t = getActiveTicket();
    if (!t) return;
    const nextStatus = e.target.value;
    if (nextStatus !== "To Do" && t.batchId) {
      const ticketBatch = getProjectBatches().find((b) => b.id === t.batchId);
      const lockInfo = ticketBatch
        ? getBatchLockInfo(ticketBatch)
        : { locked: false, blockingBatch: null };
      if (lockInfo.locked && lockInfo.blockingBatch) {
        $("detailStatusSelect").value = t.status;
        showToast(
          `Cannot start ${formatBatchLabel(ticketBatch)} until ${formatBatchLabel(lockInfo.blockingBatch)} is completed.`,
          "error",
        );
        return;
      }
    }
    t.status = nextStatus;
    t.updated = todayStr();
    t.activity.push({
      text: `Status changed to ${t.status}`,
      time: nowTimeStr(),
    });
    renderTicketDetail();
    renderTicketGrid();
    if (state.activeView === "backlog") renderBacklogView();
  });

  // Quick batch change in detail modal
  $("detailBatchSelect").addEventListener("change", (e) => {
    const t = getActiveTicket();
    if (!t) return;
    const nextBatchId = e.target.value || null;
    t.batchId = nextBatchId;
    t.updated = todayStr();
    const batch = nextBatchId
      ? getProjectBatches().find((b) => b.id === nextBatchId)
      : null;
    t.activity.push({
      text: batch
        ? `Assigned to ${formatBatchLabel(batch)}`
        : "Moved to Unbatched",
      time: nowTimeStr(),
    });
    renderTicketDetail();
    renderTicketGrid();
    if (state.activeView === "backlog") renderBacklogView();
    showToast(
      batch
        ? `${t.id} assigned to ${formatBatchLabel(batch)}.`
        : `${t.id} moved to Unbatched.`,
      batch ? "success" : "default",
    );
  });

  // Blocker resolve & flag
  $("resolveBlockerBtn").addEventListener("click", () => {
    const t = getActiveTicket();
    if (!t || !t.blocker) return;
    const prev = t.blocker;
    t.blocker = null;
    if (t.execution && t.execution.state === "Blocked") {
      t.execution.state = "Paused";
    }
    t.updated = todayStr();
    t.activity.push({ text: `Resolved blocker: ${prev}`, time: nowTimeStr() });
    renderTicketDetail();
    renderTicketGrid();
    if (state.activeView === "backlog") renderBacklogView();
    showToast(`Resolved blocker on ${t.id}.`, "success");
  });

  // Verification & Closeout handlers
  $("verifyCommitCheck").addEventListener("change", (e) => {
    $("verifyCloseBtn").disabled = !e.target.checked;
  });

  $("verifyReturnBtn").addEventListener("click", () => {
    const t = getActiveTicket();
    if (!t) return;
    t.status = "In Progress";
    t.updated = todayStr();
    t.activity.push({
      text: "Verification failed — returned to In Progress",
      time: nowTimeStr(),
    });
    renderTicketDetail();
    renderTicketGrid();
    if (state.activeView === "backlog") renderBacklogView();
    showToast(`${t.id} returned to In Progress.`);
  });

  $("verifyCloseBtn").addEventListener("click", () => {
    const t = getActiveTicket();
    if (!t) return;
    if (t.blocker) {
      showToast("Resolve outstanding blocker before closing ticket.");
      return;
    }
    t.status = "Closed";
    if (t.execution) {
      t.execution.state = "Complete";
    }
    t.updated = todayStr();
    t.activity.push({
      text: "Verified and closed ticket (simulated commit)",
      time: nowTimeStr(),
    });
    renderTicketDetail();
    renderTicketGrid();
    if (state.activeView === "backlog") renderBacklogView();
    showToast(`${t.id} verified and closed.`, "success");
  });

  $("reopenClosedBtn").addEventListener("click", () => {
    const t = getActiveTicket();
    if (!t) return;
    t.status = "In Progress";
    t.updated = todayStr();
    t.activity.push({
      text: "Reopened ticket to In Progress",
      time: nowTimeStr(),
    });
    renderTicketDetail();
    renderTicketGrid();
    if (state.activeView === "backlog") renderBacklogView();
    showToast(`${t.id} reopened.`);
  });

  // More menu
  $("detailMoreBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    $("detailMoreMenu").classList.toggle("open");
  });

  document.addEventListener("click", () => {
    $("detailMoreMenu").classList.remove("open");
    setBatchPopoverOpen(false);
    document.querySelectorAll(".backlog-batch-menu.open").forEach((m) => {
      m.classList.remove("open");
      const trig =
        m.parentElement &&
        m.parentElement.querySelector(".backlog-batch-trigger");
      if (trig) trig.setAttribute("aria-expanded", "false");
    });
  });

  $("detailAddBlockerMenuBtn").addEventListener("click", () => {
    $("detailEditBtn").click();
    setTimeout(() => $("editBlockerInput").focus(), 30);
  });

  // Delete Ticket with Confirmation
  $("detailDeleteBtn").addEventListener("click", () => {
    const t = getActiveTicket();
    if (!t) return;
    openConfirmDialog(
      "Delete Ticket",
      `Delete ${t.id} — "${t.title}" from the mock workspace?`,
      "Delete Ticket",
      true,
      () => {
        state.tickets = state.tickets.filter((item) => item.id !== t.id);
        state.selectedTicketIds = state.selectedTicketIds.filter(
          (id) => id !== t.id,
        );
        closeModal("ticketDetailBackdrop");
        renderTicketGrid();
        if (state.activeView === "backlog") renderBacklogView();
        showToast(`Deleted ${t.id}.`);
      },
    );
  });

  // Edit Mode in Detail Modal
  function renderEditAcList() {
    const container = $("editAcList");
    container.innerHTML = state.editDraftAc
      .map(
        (ac, idx) => `
          <div class="ac-item">
            <span>${escapeHtml(ac.text)}</span>
            <button type="button" class="btn btn-subtle btn-sm" data-remove-edit-ac="${idx}">✕</button>
          </div>
        `,
      )
      .join("");
    container.querySelectorAll("[data-remove-edit-ac]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.editDraftAc.splice(
          Number(btn.getAttribute("data-remove-edit-ac")),
          1,
        );
        renderEditAcList();
      });
    });
  }

  $("detailEditBtn").addEventListener("click", () => {
    const t = getActiveTicket();
    if (!t) return;
    $("detailViewBody").style.display = "none";
    $("detailEditBody").style.display = "flex";
    $("detailEditBtn").style.display = "none";

    $("editTitleInput").value = t.title;
    $("editDescInput").value = t.description;
    $("editTypeSelect").value = t.type;
    $("editStatusSelect").value = t.status;
    $("editBlockerInput").value = t.blocker || "";
    $("editNotesInput").value = t.notes || "";
    state.editDraftAc = t.acceptanceCriteria.map((ac) => ({ ...ac }));
    renderEditAcList();
  });

  $("addEditAcBtn").addEventListener("click", () => {
    const val = $("editAcInput").value.trim();
    if (!val) return;
    state.editDraftAc.push({ text: val, done: false });
    $("editAcInput").value = "";
    renderEditAcList();
  });

  $("cancelEditBtn").addEventListener("click", () => {
    renderTicketDetail();
  });

  $("saveEditBtn").addEventListener("click", () => {
    const t = getActiveTicket();
    if (!t) return;
    const title = $("editTitleInput").value.trim();
    const desc = $("editDescInput").value.trim();
    if (!title || !desc) {
      showToast("Title and description cannot be empty.");
      return;
    }
    t.title = title;
    t.description = desc;
    t.type = $("editTypeSelect").value;
    t.status = $("editStatusSelect").value;
    t.blocker = $("editBlockerInput").value.trim() || null;
    t.notes = $("editNotesInput").value.trim();
    t.acceptanceCriteria = state.editDraftAc;
    t.updated = todayStr();
    t.activity.push({ text: "Ticket details updated", time: nowTimeStr() });

    renderTicketDetail();
    renderTicketGrid();
    if (state.activeView === "backlog") renderBacklogView();
    showToast(`Updated ${t.id}.`, "success");
  });

  // Execute with Coding Agent Controls
  $("modeStartBtn").addEventListener("click", () => {
    state.executeMode = "start";
    const t = getActiveTicket();
    if (t) renderExecutionSection(t);
  });

  $("modeContinueBtn").addEventListener("click", () => {
    state.executeMode = "continue";
    const t = getActiveTicket();
    if (t) renderExecutionSection(t);
  });

  $("executeConnectAgentBtn").addEventListener("click", () => {
    openAgentsModal();
  });

  $("copyPromptBtn").addEventListener("click", () => {
    const text = $("executePromptTextarea").value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          showToast("Execution prompt copied.", "success");
        })
        .catch(() => {
          showToast("Prompt ready.");
        });
    } else {
      showToast("Prompt ready.");
    }
  });

  $("sendToAgentBtn").addEventListener("click", () => {
    const t = getActiveTicket();
    const agentId = $("executeAgentSelect").value;
    const agent = state.agents.find((a) => a.id === agentId);
    if (!t || !agent) return;

    const actionLabel =
      state.executeMode === "continue" ? "Continue Task" : "Start Task";
    openConfirmDialog(
      "Send Task to Coding Agent",
      `Send ${t.id} (${actionLabel}) to ${agent.name}?`,
      "Send to Agent",
      false,
      () => {
        if (t.status === "To Do") {
          t.status = "In Progress";
        }
        t.execution = { state: "Running", agentId: agent.id };
        t.updated = todayStr();
        t.activity.push({
          text: `${actionLabel} sent to ${agent.name}`,
          time: nowTimeStr(),
        });
        renderTicketDetail();
        renderTicketGrid();
        showToast(`Sent ${t.id} to ${agent.name}.`, "success");
      },
    );
  });

  // -----------------------------------------------------------------------
  // Confirmation Dialog Helper
  // -----------------------------------------------------------------------
  function openConfirmDialog(title, message, confirmText, isDanger, callback) {
    $("confirmModalTitle").textContent = title;
    $("confirmModalMessage").textContent = message;
    const btn = $("confirmActionBtn");
    btn.textContent = confirmText;
    btn.className = isDanger ? "btn btn-danger" : "btn btn-primary";
    state.confirmCallback = callback;
    openModal("confirmModalBackdrop");
  }

  $("confirmActionBtn").addEventListener("click", () => {
    const cb = state.confirmCallback;
    closeModal("confirmModalBackdrop");
    if (cb) cb();
  });

  // -----------------------------------------------------------------------
  // Coding Agents Modal
  // -----------------------------------------------------------------------
  function renderAgentsList() {
    $("agentsListView").style.display = "flex";
    $("agentsListFooter").style.display = "flex";
    $("agentConfigView").style.display = "none";
    $("agentConfigFooter").style.display = "none";
    $("agentsModalTitle").textContent = "Coding Agents";
    $("agentsModalSubtitle").textContent =
      "Connect the coding agents you use for development.";

    const container = $("agentListContainer");
    container.innerHTML = state.agents
      .map(
        (a) => `
          <div class="agent-row">
            <div class="agent-info">
              <div class="agent-icon-box">${escapeHtml(a.short)}</div>
              <div>
                <div class="agent-name">
                  <span>${escapeHtml(a.name)}</span>
                  <span class="status-badge ${a.connected ? "status-done" : "status-todo"}">${a.connected ? "Connected" : "Not connected"}</span>
                </div>
                <div class="agent-desc">${escapeHtml(a.description)}</div>
              </div>
            </div>
            <button type="button" class="btn ${a.connected ? "btn-secondary" : "btn-primary"} btn-sm" data-agent-action="${escapeHtml(a.id)}">
              ${a.connected ? "Manage" : "Connect"}
            </button>
          </div>
        `,
      )
      .join("");

    container.querySelectorAll("[data-agent-action]").forEach((btn) => {
      btn.addEventListener("click", () =>
        openAgentConfig(btn.getAttribute("data-agent-action")),
      );
    });
  }

  function openAgentConfig(agentId) {
    state.editingAgentId = agentId;
    const isCustom = agentId === null;
    const agent = isCustom ? null : state.agents.find((a) => a.id === agentId);

    $("agentsListView").style.display = "none";
    $("agentsListFooter").style.display = "none";
    $("agentConfigView").style.display = "flex";
    $("agentConfigFooter").style.display = "flex";
    $("agentTestResultBanner").style.display = "none";

    if (isCustom) {
      $("agentsModalTitle").textContent = "Add Custom Agent";
      $("agentsModalSubtitle").textContent =
        "Configure a custom local or MCP coding agent.";
      $("agentConfigName").value = "";
      $("agentConfigMethod").value = "Local CLI";
      $("agentConfigCommand").value = "";
      $("agentConfigDir").value = "~/projects/ticket";
      $("agentDisconnectBtn").style.display = "none";
      $("agentConnectSaveBtn").textContent = "Connect Agent";
    } else {
      $("agentsModalTitle").textContent =
        `${agent.connected ? "Manage" : "Connect"} ${agent.name}`;
      $("agentsModalSubtitle").textContent = agent.description;
      $("agentConfigName").value = agent.name;
      $("agentConfigMethod").value = agent.method;
      $("agentConfigCommand").value = agent.command;
      $("agentConfigDir").value = agent.directory;
      $("agentDisconnectBtn").style.display = agent.connected
        ? "inline-flex"
        : "none";
      $("agentConnectSaveBtn").textContent = agent.connected
        ? "Save Settings"
        : "Connect Agent";
    }
  }

  function openAgentsModal() {
    renderAgentsList();
    openModal("agentsModalBackdrop");
  }

  $("openAgentsBtn").addEventListener("click", openAgentsModal);
  $("addCustomAgentBtn").addEventListener("click", () => openAgentConfig(null));
  $("agentConfigCancelBtn").addEventListener("click", renderAgentsList);

  $("agentTestConnBtn").addEventListener("click", () => {
    const name = $("agentConfigName").value.trim() || "Agent";
    const banner = $("agentTestResultBanner");
    banner.className = "info-banner success";
    banner.textContent = `Simulated connection test succeeded for ${name}.`;
    banner.style.display = "flex";
  });

  $("agentConnectSaveBtn").addEventListener("click", () => {
    const name = $("agentConfigName").value.trim();
    if (!name) {
      showToast("Agent name is required.");
      return;
    }
    const method = $("agentConfigMethod").value;
    const command =
      $("agentConfigCommand").value.trim() ||
      name.toLowerCase().replace(/\s+/g, "-");
    const directory = $("agentConfigDir").value.trim() || "~/projects/ticket";

    if (state.editingAgentId === null) {
      const newId = "custom-" + Date.now();
      state.agents.push({
        id: newId,
        name,
        short: name.slice(0, 2).toUpperCase(),
        description: `Custom ${method} coding agent.`,
        connected: true,
        method,
        command,
        directory,
      });
      showToast(`Connected custom agent ${name}.`, "success");
    } else {
      const agent = state.agents.find((a) => a.id === state.editingAgentId);
      if (agent) {
        agent.name = name;
        agent.method = method;
        agent.command = command;
        agent.directory = directory;
        agent.connected = true;
        showToast(`${agent.name} is now connected.`, "success");
      }
    }

    completeOnboardingStep("agent");
    renderHeaderAndMeta();
    renderAgentsList();
    if (state.onboarding.activeStepId === "agent") {
      renderOnboardingPane();
    }
    if ($("ticketDetailBackdrop").classList.contains("open")) {
      const t = getActiveTicket();
      if (t) renderExecutionSection(t);
    }
  });

  $("agentDisconnectBtn").addEventListener("click", () => {
    const agent = state.agents.find((a) => a.id === state.editingAgentId);
    if (agent) {
      agent.connected = false;
      showToast(`Disconnected ${agent.name}.`);
    }
    renderHeaderAndMeta();
    renderAgentsList();
    if ($("ticketDetailBackdrop").classList.contains("open")) {
      const t = getActiveTicket();
      if (t) renderExecutionSection(t);
    }
  });

  // -----------------------------------------------------------------------
  // Settings Modal
  // -----------------------------------------------------------------------
  $("openSettingsBtn").addEventListener("click", () => {
    $("settingsRepoDisplay").textContent = state.github.connected
      ? `${state.github.repo} (${state.github.branch})`
      : "Not connected";
    $("settingsFolderInput").value = state.settings.defaultFolder;

    const agentSel = $("settingsDefaultAgentSelect");
    const connected = state.agents.filter((a) => a.connected);
    agentSel.innerHTML =
      `<option value="">None (ask per ticket)</option>` +
      connected
        .map(
          (a) =>
            `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)}</option>`,
        )
        .join("");
    agentSel.value = state.settings.defaultAgentId;

    openModal("settingsModalBackdrop");
  });

  $("settingsChangeRepoBtn").addEventListener("click", () => {
    closeModal("settingsModalBackdrop");
    renderGithubModal();
    openModal("githubModalBackdrop");
  });

  $("saveSettingsBtn").addEventListener("click", () => {
    let folder = $("settingsFolderInput").value.trim() || "tickets/";
    if (!folder.endsWith("/")) folder += "/";
    state.settings.defaultFolder = folder;
    state.github.folder = folder;
    state.settings.defaultAgentId = $("settingsDefaultAgentSelect").value;

    renderHeaderAndMeta();
    closeModal("settingsModalBackdrop");
    showToast("Settings saved.", "success");
  });

  $("reopenOnboardingBtn").addEventListener("click", () => {
    state.onboarding.dismissed = false;
    state.onboarding.collapsed = false;
    closeModal("settingsModalBackdrop");
    renderOnboardingCard();
  });

  // -----------------------------------------------------------------------
  // Guided Onboarding (Floating Card + Right-Hand Setup Pane)
  // -----------------------------------------------------------------------
  const ONBOARDING_STEPS = [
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

  function completeOnboardingStep(stepId, silent = false) {
    if (!state.onboarding.steps[stepId]) {
      state.onboarding.steps[stepId] = true;
    }
    const allComplete = ONBOARDING_STEPS.every(
      (s) => state.onboarding.steps[s.id],
    );
    if (allComplete && !state.onboarding.dismissed) {
      state.onboarding.dismissed = true;
      closeOnboardingPane();
      if (!silent) showToast("Setup complete.", "success");
    }
    renderOnboardingCard();
  }

  function renderOnboardingCard() {
    const card = $("onboardingCard");
    if (state.onboarding.dismissed) {
      card.classList.add("hidden");
      return;
    }
    card.classList.remove("hidden");
    card.classList.toggle("collapsed", state.onboarding.collapsed);
    $("onboardingCardToggle").setAttribute(
      "aria-expanded",
      String(!state.onboarding.collapsed),
    );
    $("onboardingChevron").style.transform = state.onboarding.collapsed
      ? "rotate(180deg)"
      : "";

    const completedCount = ONBOARDING_STEPS.filter(
      (s) => state.onboarding.steps[s.id],
    ).length;
    $("onboardingCount").textContent =
      `${completedCount}/${ONBOARDING_STEPS.length}`;
    $("onboardingProgressFill").style.width =
      `${Math.round((completedCount / ONBOARDING_STEPS.length) * 100)}%`;

    const list = $("onboardingStepsList");
    list.innerHTML = ONBOARDING_STEPS.map((step) => {
      const isDone = state.onboarding.steps[step.id];
      const isActive = state.onboarding.activeStepId === step.id;
      return `
            <button type="button" class="onboarding-step-btn ${isDone ? "done" : ""} ${isActive ? "active" : ""}" data-onboarding-step="${step.id}">
              <span class="onboarding-step-check">${isDone ? "✓" : ""}</span>
              <span>${escapeHtml(step.label)}</span>
              ${step.optional && !isDone ? '<span class="onboarding-step-opt">Optional</span>' : ""}
            </button>
          `;
    }).join("");

    list.querySelectorAll("[data-onboarding-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openOnboardingStep(btn.getAttribute("data-onboarding-step"));
      });
    });
  }

  function toggleOnboardingCardCollapse() {
    state.onboarding.collapsed = !state.onboarding.collapsed;
    renderOnboardingCard();
  }

  $("onboardingCardToggle").addEventListener(
    "click",
    toggleOnboardingCardCollapse,
  );
  $("onboardingCardToggle").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleOnboardingCardCollapse();
    }
  });

  function closeOnboardingPane() {
    state.onboarding.activeStepId = null;
    $("onboardingPane").classList.remove("open");
    document.body.classList.remove("onboarding-pane-open");
    renderOnboardingCard();
  }

  $("closeOnboardingPaneBtn").addEventListener("click", closeOnboardingPane);

  function openNextIncompleteStep(afterStepId) {
    const idx = ONBOARDING_STEPS.findIndex((s) => s.id === afterStepId);
    const remaining = [
      ...ONBOARDING_STEPS.slice(idx + 1),
      ...ONBOARDING_STEPS.slice(0, idx),
    ];
    const next = remaining.find((s) => !state.onboarding.steps[s.id]);
    if (next && !state.onboarding.dismissed) {
      openOnboardingStep(next.id);
    } else {
      closeOnboardingPane();
    }
  }

  function openOnboardingStep(stepId) {
    if (stepId === "account") {
      closeOnboardingPane();
      openAuthModal("signup");
      return;
    }
    state.onboarding.activeStepId = stepId;
    state.onboarding.collapsed = true;
    $("onboardingPane").classList.add("open");
    document.body.classList.add("onboarding-pane-open");
    renderOnboardingCard();
    renderOnboardingPane();
  }

  function renderOnboardingPane() {
    const stepId = state.onboarding.activeStepId;
    if (!stepId) return;
    const stepMeta = ONBOARDING_STEPS.find((s) => s.id === stepId);
    $("onboardingPaneTitle").textContent = stepMeta ? stepMeta.label : "Setup";

    const body = $("onboardingPaneBody");
    const footer = $("onboardingPaneFooter");
    footer.innerHTML = "";

    if (stepId === "account") {
      const firstNameVal =
        state.account.firstName ||
        (state.account.name ? state.account.name.split(" ")[0] : "");
      const lastNameVal =
        state.account.lastName ||
        (state.account.name && state.account.name.includes(" ")
          ? state.account.name.split(" ").slice(1).join(" ")
          : "");
      const showConfirmBox = Boolean(
        state.account.pendingConfirm || state.account.confirmed,
      );
      body.innerHTML = `
            <div class="account-card-container">
              <div class="form-row">
                <div class="form-field">
                  <input type="text" class="input-control" id="obFirstNameInput" placeholder="First Name" aria-label="First Name" value="${escapeHtml(firstNameVal)}" required />
                  <span class="field-error" id="obFirstNameError">First name is required.</span>
                </div>
                <div class="form-field">
                  <input type="text" class="input-control" id="obLastNameInput" placeholder="Last Name" aria-label="Last Name" value="${escapeHtml(lastNameVal)}" required />
                  <span class="field-error" id="obLastNameError">Last name is required.</span>
                </div>
              </div>
              <div class="form-field">
                <input type="email" class="input-control" id="obEmailInput" placeholder="Email" aria-label="Email" value="${escapeHtml(state.account.email || "")}" required />
                <span class="field-error" id="obEmailError">Enter a valid email address.</span>
              </div>
              <div class="form-field">
                <input type="password" class="input-control" id="obPasswordInput" placeholder="Password (min 8 characters)" aria-label="Password" value="${escapeHtml(state.account.password || "")}" required />
                <span class="field-error" id="obPasswordError">Password must be at least 8 characters.</span>
              </div>
              <div class="form-field">
                <input type="password" class="input-control" id="obConfirmPasswordInput" placeholder="Confirm Password" aria-label="Confirm Password" value="${escapeHtml(state.account.password || "")}" required />
                <span class="field-error" id="obConfirmPasswordError">Passwords must match.</span>
              </div>
              <div style="margin-top: 2px;">
                <button type="button" class="btn btn-primary" id="obAccountBtn">${state.account.created ? "Save Account" : "Create Account"}</button>
              </div>
              <div class="confirm-account-box" id="obConfirmAccountBox" style="display:${showConfirmBox ? "flex" : "none"};">
                <div class="form-field">
                  <input type="text" class="input-control" id="obConfirmCodeInput" placeholder="Confirm Account — Verification Code" aria-label="Confirm Account Verification Code" value="${escapeHtml(state.account.confirmCode || "")}" required />
                  <span class="field-error" id="obConfirmCodeError">Verification code is required.</span>
                </div>
                <div style="display:flex; align-items:center; gap:10px;">
                  <button type="button" class="btn btn-primary" id="obConfirmBtn">Confirm</button>
                  <span class="drop-placement-badge" id="obConfirmStatusBadge" style="display:none;"></span>
                </div>
              </div>
            </div>
          `;

      const clearFieldInvalid = (inputId, errorId) => {
        const inp = $(inputId);
        const err = $(errorId);
        if (!inp) return;
        inp.addEventListener("input", () => {
          inp.classList.remove("is-invalid");
          if (err) err.classList.remove("visible");
        });
      };
      clearFieldInvalid("obFirstNameInput", "obFirstNameError");
      clearFieldInvalid("obLastNameInput", "obLastNameError");
      clearFieldInvalid("obEmailInput", "obEmailError");
      clearFieldInvalid("obPasswordInput", "obPasswordError");
      clearFieldInvalid("obConfirmPasswordInput", "obConfirmPasswordError");
      clearFieldInvalid("obConfirmCodeInput", "obConfirmCodeError");

      const flagInvalid = (inputId, errorId, msg) => {
        const inp = $(inputId);
        const err = $(errorId);
        if (inp) inp.classList.add("is-invalid");
        if (err) {
          if (msg) err.textContent = msg;
          err.classList.add("visible");
        }
      };

      $("obAccountBtn").addEventListener("click", () => {
        const firstName = $("obFirstNameInput").value.trim();
        const lastName = $("obLastNameInput").value.trim();
        const email = $("obEmailInput").value.trim();
        const password = $("obPasswordInput").value;
        const confirmPassword = $("obConfirmPasswordInput").value;

        let valid = true;
        if (!firstName) {
          flagInvalid(
            "obFirstNameInput",
            "obFirstNameError",
            "First name is required.",
          );
          valid = false;
        }
        if (!lastName) {
          flagInvalid(
            "obLastNameInput",
            "obLastNameError",
            "Last name is required.",
          );
          valid = false;
        }
        if (!email || !email.includes("@") || !email.includes(".")) {
          flagInvalid(
            "obEmailInput",
            "obEmailError",
            !email ? "Email is required." : "Email must include @ and .",
          );
          valid = false;
        }
        if (!password || password.length < 8) {
          flagInvalid(
            "obPasswordInput",
            "obPasswordError",
            !password
              ? "Password is required."
              : "Password must be at least 8 characters.",
          );
          valid = false;
        }
        if (!confirmPassword || confirmPassword !== password) {
          flagInvalid(
            "obConfirmPasswordInput",
            "obConfirmPasswordError",
            !confirmPassword
              ? "Please confirm your password."
              : "Passwords do not match.",
          );
          valid = false;
        }

        if (!valid) return;

        state.account = {
          ...state.account,
          firstName,
          lastName,
          name: `${firstName} ${lastName}`,
          email,
          password,
          pendingConfirm: true,
        };
        $("obConfirmAccountBox").style.display = "flex";
        setTimeout(() => $("obConfirmCodeInput").focus(), 40);
      });

      $("obConfirmBtn").addEventListener("click", () => {
        const code = $("obConfirmCodeInput").value.trim();
        if (!code) {
          flagInvalid(
            "obConfirmCodeInput",
            "obConfirmCodeError",
            "Verification code is required.",
          );
          return;
        }

        const btn = $("obConfirmBtn");
        const badge = $("obConfirmStatusBadge");
        btn.disabled = true;
        badge.classList.remove("fading");
        badge.style.display = "inline-flex";
        badge.innerHTML = '<span class="drop-spinner"></span>';

        setTimeout(() => {
          badge.innerHTML = `
                <span class="drop-check-circle" aria-label="Confirmed">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </span>
              `;
          setTimeout(() => {
            state.account = {
              ...state.account,
              created: true,
              loggedIn: true,
              confirmed: true,
              pendingConfirm: false,
              confirmCode: code,
            };
            renderHeaderAndMeta();
            completeOnboardingStep("account");
            showToast(
              `Account confirmed for ${state.account.name}.`,
              "success",
            );
            openNextIncompleteStep("account");
          }, 750);
        }, 320);
      });
    } else if (stepId === "github") {
      const isAuthed = state.github.authenticated;
      body.innerHTML = `
            <div class="info-banner ${isAuthed ? "success" : ""}">
              <div style="display:flex; align-items:center; gap:10px;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
                </svg>
                <div>
                  <div style="font-weight:600; color:var(--text-primary);">${isAuthed ? `Connected as ${state.github.account}` : "Not connected"}</div>
                </div>
              </div>
            </div>
          `;
      footer.innerHTML = `<button type="button" class="btn btn-primary" id="obGithubBtn" ${isAuthed ? "disabled" : ""}>${isAuthed ? "Connected ✓" : "Connect GitHub"}</button>`;
      if (!isAuthed) {
        $("obGithubBtn").addEventListener("click", () => {
          state.github.authenticated = true;
          completeOnboardingStep("github");
          renderHeaderAndMeta();
          showToast(`Connected ${state.github.account}.`, "success");
          openNextIncompleteStep("github");
        });
      }
    } else if (stepId === "repo") {
      if (!state.github.authenticated) {
        body.innerHTML = `<div class="info-banner"><span>Connect GitHub before selecting a repository.</span><button type="button" class="btn btn-secondary btn-sm" id="obGoGithubBtn">Connect GitHub</button></div>`;
        $("obGoGithubBtn").addEventListener("click", () =>
          openOnboardingStep("github"),
        );
        return;
      }
      body.innerHTML = `
            <div class="form-field">
              <label class="field-label" for="obRepoSelect">Repository</label>
              <select class="select-control" id="obRepoSelect">
                <option value="sean-pelillo/ticket">sean-pelillo/ticket</option>
                <option value="example/web-app">example/web-app</option>
                <option value="example/api-service">example/api-service</option>
              </select>
            </div>
            <div class="form-field">
              <label class="field-label" for="obBranchSelect">Branch</label>
              <select class="select-control" id="obBranchSelect">
                <option value="main">main</option>
                <option value="develop">develop</option>
                <option value="feat/v0.1-prototype">feat/v0.1-prototype</option>
              </select>
            </div>
          `;
      $("obRepoSelect").value = state.github.repo;
      $("obBranchSelect").value = state.github.branch;
      footer.innerHTML = `<button type="button" class="btn btn-primary" id="obSaveRepoBtn">Save</button>`;
      $("obSaveRepoBtn").addEventListener("click", () => {
        state.github.connected = true;
        state.github.repo = $("obRepoSelect").value;
        state.github.branch = $("obBranchSelect").value;
        if (!state.github.lastSynced) {
          state.github.lastSynced = new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          });
        }
        completeOnboardingStep("repo");
        renderHeaderAndMeta();
        showToast(
          `Selected ${state.github.repo} (${state.github.branch}).`,
          "success",
        );
        openNextIncompleteStep("repo");
      });
    } else if (stepId === "folder") {
      if (!state.github.authenticated) {
        body.innerHTML = `<div class="info-banner"><span>Connect GitHub before configuring the ticket folder.</span><button type="button" class="btn btn-secondary btn-sm" id="obGoGithubBtn">Connect GitHub</button></div>`;
        $("obGoGithubBtn").addEventListener("click", () =>
          openOnboardingStep("github"),
        );
        return;
      }
      body.innerHTML = `
            <div class="form-field">
              <label class="field-label" for="obFolderPreset">Repository folder</label>
              <select class="select-control" id="obFolderPreset">
                <option value="tickets/">tickets/</option>
                <option value=".tickets/">.tickets/</option>
                <option value="docs/tickets/">docs/tickets/</option>
                <option value="custom">Custom path...</option>
              </select>
            </div>
            <div class="form-field">
              <label class="field-label" for="obFolderInput">Folder path</label>
              <input type="text" class="input-control" id="obFolderInput" value="${escapeHtml(state.github.folder)}" />
            </div>
          `;
      const preset = $("obFolderPreset");
      const folderInput = $("obFolderInput");
      if (
        ["tickets/", ".tickets/", "docs/tickets/"].includes(state.github.folder)
      ) {
        preset.value = state.github.folder;
      } else {
        preset.value = "custom";
      }
      preset.addEventListener("change", () => {
        if (preset.value !== "custom") {
          folderInput.value = preset.value;
        } else {
          folderInput.focus();
        }
      });
      footer.innerHTML = `<button type="button" class="btn btn-primary" id="obSaveFolderBtn">Save</button>`;
      $("obSaveFolderBtn").addEventListener("click", () => {
        let folder = folderInput.value.trim() || "tickets/";
        if (!folder.endsWith("/")) folder += "/";
        state.github.folder = folder;
        state.settings.defaultFolder = folder;
        completeOnboardingStep("folder");
        renderHeaderAndMeta();
        showToast(`Ticket folder set to ${folder}.`, "success");
        openNextIncompleteStep("folder");
      });
    } else if (stepId === "agent") {
      body.innerHTML = `
            <div class="agent-list">
              ${state.agents
                .map(
                  (a) => `
                <div class="agent-row" style="padding:10px 12px;">
                  <div class="agent-info">
                    <div class="agent-icon-box" style="width:30px; height:30px; font-size:11px;">${escapeHtml(a.short)}</div>
                    <div>
                      <div class="agent-name" style="font-size:13px;">${escapeHtml(a.name)}</div>
                      <div class="agent-desc">${escapeHtml(a.method)}</div>
                    </div>
                  </div>
                  <button type="button" class="btn ${a.connected ? "btn-secondary" : "btn-primary"} btn-sm" data-ob-agent="${escapeHtml(a.id)}">
                    ${a.connected ? "Connected" : "Connect"}
                  </button>
                </div>
              `,
                )
                .join("")}
            </div>
            <button type="button" class="btn btn-secondary" id="obCustomAgentBtn" style="width:100%;">+ Add Custom Agent</button>
          `;
      body.querySelectorAll("[data-ob-agent]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-ob-agent");
          openAgentsModal();
          openAgentConfig(id);
        });
      });
      $("obCustomAgentBtn").addEventListener("click", () => {
        openAgentsModal();
        openAgentConfig(null);
      });
      footer.innerHTML = `
            <button type="button" class="btn btn-subtle" id="obSkipAgentBtn" style="margin-right:auto;">Skip</button>
            <button type="button" class="btn btn-primary" id="obDoneAgentBtn">Continue</button>
          `;
      $("obSkipAgentBtn").addEventListener("click", () => {
        completeOnboardingStep("agent", true);
        openNextIncompleteStep("agent");
      });
      $("obDoneAgentBtn").addEventListener("click", () => {
        if (state.agents.some((a) => a.connected)) {
          completeOnboardingStep("agent");
        }
        openNextIncompleteStep("agent");
      });
    } else if (stepId === "ticket") {
      const folder = state.github.folder || "tickets/";
      body.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:10px;">
              <button type="button" class="btn btn-primary" id="obCreateTicketBtn" style="width:100%;">Create Ticket</button>
              <button type="button" class="btn btn-secondary" id="obImportTicketsBtn" style="width:100%;">Import Tickets from ${escapeHtml(folder)}</button>
            </div>
          `;
      $("obCreateTicketBtn").addEventListener("click", () => {
        openCreateTicketModal();
      });
      $("obImportTicketsBtn").addEventListener("click", () => {
        const id = nextProjectTicketId();
        state.tickets.unshift({
          id,
          title: "Imported Repository Ticket",
          type: "Feature",
          status: "To Do",
          batchId: null,
          blocker: null,
          execution: { state: "Idle", agentId: null },
          testResult: "Not run",
          created: todayStr(),
          updated: todayStr(),
          description: `Imported from ${state.github.repo}/${folder}${id}.md.`,
          acceptanceCriteria: [
            {
              text: "Verify imported Markdown frontmatter matches schema",
              done: false,
            },
          ],
          notes: "",
          activity: [{ text: `Imported from ${folder}`, time: nowTimeStr() }],
        });
        renderTicketGrid();
        if (state.activeView === "backlog") renderBacklogView();
        completeOnboardingStep("ticket");
        showToast(
          `Imported ${id} | Imported Repository Ticket from ${folder}.`,
          "success",
        );
      });
    }
  }

  // -----------------------------------------------------------------------
  // Floating Bottom-Right AI Assistant (Simulated)
  // -----------------------------------------------------------------------
  function setFloatingAiOpen(open) {
    state.aiFloatingOpen = open;
    $("aiFloatingCard").classList.toggle("open", open);
    $("aiLauncherBtn").setAttribute("aria-expanded", String(open));
    if (open) {
      setTimeout(() => $("assistantInput").focus(), 60);
    }
  }

  $("aiLauncherBtn").addEventListener("click", () =>
    setFloatingAiOpen(!state.aiFloatingOpen),
  );
  $("collapseFloatingAiBtn").addEventListener("click", () =>
    setFloatingAiOpen(false),
  );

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

  function appendChatMsg(text, role) {
    const div = document.createElement("div");
    div.className = `chat-msg ${role}`;
    div.textContent = text;
    $("assistantMessages").appendChild(div);
    $("assistantMessages").scrollTop = $("assistantMessages").scrollHeight;
  }

  function sendAssistantMessage(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    appendChatMsg(trimmed, "user");
    $("assistantInput").value = "";

    const typing = document.createElement("div");
    typing.className = "typing-indicator";
    typing.textContent = "Thinking...";
    $("assistantMessages").appendChild(typing);
    $("assistantMessages").scrollTop = $("assistantMessages").scrollHeight;

    setTimeout(() => {
      typing.remove();
      appendChatMsg(buildSimulatedAiResponse(trimmed), "assistant");
    }, 350);
  }

  $("assistantForm").addEventListener("submit", (e) => {
    e.preventDefault();
    sendAssistantMessage($("assistantInput").value);
  });

  // -----------------------------------------------------------------------
  // Ticket-Specific AI Assistant (Simulated Groq)
  // -----------------------------------------------------------------------
  function setTicketAssistantOpen(open) {
    state.ticketAssistantOpen = open;
    $("ticketDetailModal").classList.toggle("with-assistant", open);
    if ($("toggleTicketAssistantBtn"))
      $("toggleTicketAssistantBtn").setAttribute("aria-expanded", String(open));
    if (open) {
      const t = getActiveTicket();
      if (t) renderTicketAssistantMessages(t);
      setTimeout(() => $("ticketAssistantInput").focus(), 40);
    }
  }

  if ($("toggleTicketAssistantBtn")) {
    $("toggleTicketAssistantBtn").addEventListener("click", () => {
      setTicketAssistantOpen(!state.ticketAssistantOpen);
    });
  }

  $("closeTicketAssistantBtn").addEventListener("click", () => {
    setTicketAssistantOpen(false);
  });

  function renderTicketAssistantMessages(ticket) {
    $("ticketAssistantScopeLabel").textContent = `AI · ${ticket.id}`;
    if (!state.ticketChats[ticket.id]) {
      state.ticketChats[ticket.id] = [
        {
          role: "assistant",
          text: `Scoped to ${ticket.id} (${ticket.status}). Ask what remains, whether acceptance criteria are sufficient, why it's blocked, or how to improve the agent prompt.`,
        },
      ];
    }
    const container = $("ticketAssistantMessages");
    container.innerHTML = "";
    state.ticketChats[ticket.id].forEach((msg) => {
      const div = document.createElement("div");
      div.className = `chat-msg ${msg.role}`;
      div.textContent = msg.text;
      container.appendChild(div);
    });
    container.scrollTop = container.scrollHeight;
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

  $("ticketAssistantForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const t = getActiveTicket();
    const trimmed = $("ticketAssistantInput").value.trim();
    if (!t || !trimmed) return;

    if (!state.ticketChats[t.id]) state.ticketChats[t.id] = [];
    state.ticketChats[t.id].push({ role: "user", text: trimmed });
    $("ticketAssistantInput").value = "";
    renderTicketAssistantMessages(t);

    const typing = document.createElement("div");
    typing.className = "typing-indicator";
    typing.textContent = "Thinking...";
    $("ticketAssistantMessages").appendChild(typing);
    $("ticketAssistantMessages").scrollTop = $(
      "ticketAssistantMessages",
    ).scrollHeight;

    const targetId = t.id;
    setTimeout(() => {
      typing.remove();
      const reply = buildTicketAiResponse(t, trimmed);
      state.ticketChats[targetId].push({ role: "assistant", text: reply });
      if (
        getActiveTicket() &&
        getActiveTicket().id === targetId &&
        state.ticketAssistantOpen
      ) {
        renderTicketAssistantMessages(t);
      }
    }, 350);
  });

  // -----------------------------------------------------------------------
  // Backlog Page, Batches, Projects & Header Navigation
  // -----------------------------------------------------------------------
  function setActiveHeaderNav(activeId) {
    ["navDashboardBtn", "navBacklogBtn", "navProjectsBtn"].forEach((id) => {
      $(id).classList.toggle("active", id === activeId);
    });
  }

  function setActiveView(view) {
    state.activeView = view;
    const views = {
      tickets: $("ticketsView"),
      backlog: $("backlogView"),
      projects: $("projectsView"),
    };
    Object.values(views).forEach((el) => {
      el.style.display = "none";
      el.classList.remove("view-entering");
    });

    let targetEl = views.tickets;
    if (view === "projects") {
      targetEl = views.projects;
      setActiveHeaderNav("navProjectsBtn");
      renderProjectsGrid();
    } else if (view === "backlog") {
      targetEl = views.backlog;
      setActiveHeaderNav("navBacklogBtn");
      renderBacklogView();
    } else {
      setActiveHeaderNav("navDashboardBtn");
      renderTicketGrid();
    }

    targetEl.style.display = "block";
    void targetEl.offsetWidth;
    targetEl.classList.add("view-entering");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function switchToProject(projectId, silent = false) {
    const currentProj = state.projects.find(
      (p) => p.id === state.activeProjectId,
    );
    if (currentProj) {
      currentProj.tickets = state.tickets;
    }

    const target = state.projects.find((p) => p.id === projectId);
    if (!target) return;

    state.activeProjectId = target.id;
    state.tickets = target.tickets;
    state.selectedTicketIds = [];
    state.selectedBatchId = getDefaultBatchIdForProject();
    state.batchSearchQuery = "";
    state.expandedBatchIds = {};
    state.github.connected = true;
    state.github.authenticated = true;
    state.github.repo = target.repo;
    state.github.branch = target.branch;
    state.github.folder = target.folder;
    state.github.lastSynced = target.lastSynced;
    state.settings.defaultFolder = target.folder;

    state.filters.search = "";
    $("searchInput").value = "";

    renderHeaderAndMeta();
    renderTicketGrid();
    setActiveView("tickets");

    if (!silent) {
      showToast(`Switched to ${target.name}.`, "success");
    }
  }

  function openBatchModal(batchId = null) {
    state.editingBatchId = batchId;
    $("batchNameError").classList.remove("visible");

    if (batchId) {
      const batch = getProjectBatches().find((b) => b.id === batchId);
      if (!batch) return;
      $("batchModalTitle").textContent = "Edit Batch";
      $("batchCodeBadge").textContent = batch.code || "";
      $("batchCodeBadge").style.display = batch.code ? "inline-flex" : "none";
      $("batchSubmitBtn").textContent = "Save Changes";
      $("batchNameInput").value = batch.name;
      $("batchDescInput").value = batch.description || "";
    } else {
      $("batchModalTitle").textContent = "New Batch";
      $("batchCodeBadge").style.display = "none";
      $("batchSubmitBtn").textContent = "Create Batch";
      $("batchForm").reset();
    }

    openModal("batchModalBackdrop");
    setTimeout(() => $("batchNameInput").focus(), 40);
  }

  function renderBacklogTicketRowHtml(t, batches) {
    const currentBatch = t.batchId
      ? batches.find((b) => b.id === t.batchId)
      : null;
    const currentLabel = currentBatch
      ? formatBatchLabel(currentBatch)
      : "Unbatched";

    const optionsHtml = `
          <button type="button" class="backlog-batch-option ${!t.batchId ? "active" : ""}" data-batch-choice="" role="option" aria-selected="${!t.batchId}">
            <span>Unbatched</span>
          </button>
          ${batches
            .map(
              (b) => `
            <button type="button" class="backlog-batch-option ${t.batchId === b.id ? "active" : ""}" data-batch-choice="${escapeHtml(b.id)}" role="option" aria-selected="${t.batchId === b.id}">
              <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(formatBatchLabel(b))}</span>
            </button>
          `,
            )
            .join("")}
        `;

    return `
          <div class="backlog-ticket-row" data-backlog-row="${escapeHtml(t.id)}">
            <div class="backlog-ticket-left" data-open-ticket="${escapeHtml(t.id)}" role="button" tabindex="0">
              <span class="ticket-id">${escapeHtml(t.id)}</span>
              <span style="color:var(--text-subtle); font-size:12px;">|</span>
              <span class="backlog-ticket-title">${escapeHtml(t.title)}</span>
              ${t.blocker ? `<span class="blocker-pill" title="${escapeHtml(t.blocker)}">Blocked</span>` : ""}
            </div>
            <div class="backlog-ticket-controls">
              <span class="drop-placement-badge" data-backlog-badge="${escapeHtml(t.id)}" style="display:none;"></span>
              <span class="status-badge ${statusClass(t.status)}">${escapeHtml(t.status)}</span>
              <div class="backlog-batch-dropdown" data-move-ticket-batch="${escapeHtml(t.id)}">
                <button type="button" class="backlog-batch-trigger" aria-haspopup="listbox" aria-expanded="false" aria-label="Move ${escapeHtml(formatTicketLabel(t))} to batch">
                  <span class="backlog-batch-trigger-label">${escapeHtml(currentLabel)}</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0; color:var(--text-subtle);">
                    <path d="m6 9 6 6 6-6"/>
                  </svg>
                </button>
                <div class="backlog-batch-menu" role="listbox" aria-label="Select batch">
                  ${optionsHtml}
                </div>
              </div>
            </div>
          </div>
        `;
  }

  function renderBacklogView() {
    const batches = getProjectBatches()
      .slice()
      .sort((a, b) => (a.code || "").localeCompare(b.code || ""));
    const validBatchIds = new Set(batches.map((b) => b.id));
    const unbatched = state.tickets.filter(
      (t) => !t.batchId || !validBatchIds.has(t.batchId),
    );

    $("backlogSummaryLabel").textContent =
      `${batches.length} ${batches.length === 1 ? "batch" : "batches"} · ${unbatched.length} unbatched`;

    const batchesListEl = $("backlogBatchesList");
    if (batches.length === 0) {
      batchesListEl.innerHTML = `
            <div class="empty-state">
              <p style="margin:0 0 10px; font-weight:600; color:var(--text-primary);">No batches yet</p>
              <button type="button" class="btn btn-primary btn-sm" id="emptyCreateBatchBtn">+ New Batch</button>
            </div>
          `;
      $("emptyCreateBatchBtn").addEventListener("click", () =>
        openBatchModal(),
      );
    } else {
      batchesListEl.innerHTML = batches
        .map((b) => {
          const bt = state.tickets.filter((t) => t.batchId === b.id);
          const closedCount = bt.filter((t) => t.status === "Closed").length;
          const pct =
            bt.length > 0 ? Math.round((closedCount / bt.length) * 100) : 0;
          const isExpanded = Boolean(state.expandedBatchIds[b.id]);
          const completed = isBatchCompleted(b);
          const lockInfo = getBatchLockInfo(b);
          const stateBadge = completed
            ? `<span class="status-badge status-done">Completed</span>`
            : lockInfo.locked && lockInfo.blockingBatch
              ? `<span class="batch-locked-icon" data-tooltip="Cannot start until ${escapeHtml(formatBatchLabel(lockInfo.blockingBatch))} is completed" data-tooltip-pos="top" title="Cannot start until ${escapeHtml(formatBatchLabel(lockInfo.blockingBatch))} is completed" aria-label="Cannot start until ${escapeHtml(formatBatchLabel(lockInfo.blockingBatch))} is completed">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                  </span>`
              : "";

          return `
              <article class="batch-card" data-batch-id="${escapeHtml(b.id)}">
                <div class="batch-card-main">
                  <div class="batch-card-info">
                    <div class="batch-card-title-row">
                      <h2 class="batch-card-title">${escapeHtml(formatBatchLabel(b))}</h2>
                      ${stateBadge}
                    </div>
                    ${b.description ? `<p class="batch-card-desc">${escapeHtml(b.description)}</p>` : ""}
                  </div>
                  <div class="batch-card-right">
                    <div class="batch-progress-row">
                      <div class="batch-progress-track">
                        <div class="batch-progress-fill" style="width:${pct}%;"></div>
                      </div>
                      <span class="batch-progress-text">${closedCount} / ${bt.length} closed</span>
                    </div>
                    <div class="batch-card-actions">
                      <button type="button" class="btn btn-subtle btn-sm" data-toggle-batch="${escapeHtml(b.id)}" aria-expanded="${isExpanded}" style="display:inline-flex; align-items:center; gap:5px;">
                        <span>Tickets</span>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="transition: transform 0.18s ease; transform: rotate(${isExpanded ? "180deg" : "0deg"});">
                          <path d="m6 9 6 6 6-6"/>
                        </svg>
                      </button>
                      <button type="button" class="icon-action-btn icon-edit-btn" data-edit-batch="${escapeHtml(b.id)}" data-tooltip="Edit batch" aria-label="Edit batch">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>
                        </svg>
                      </button>
                      <button type="button" class="icon-action-btn icon-delete-btn" data-delete-batch="${escapeHtml(b.id)}" data-tooltip="Delete batch" aria-label="Delete batch">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>
                        </svg>
                      </button>
                      <button type="button" class="btn btn-primary btn-sm" data-open-batch="${escapeHtml(b.id)}">Open in Dashboard</button>
                    </div>
                  </div>
                </div>
                ${
                  isExpanded
                    ? `
                  <div class="batch-card-tickets">
                    ${
                      bt.length > 0
                        ? bt
                            .map((t) => renderBacklogTicketRowHtml(t, batches))
                            .join("")
                        : '<span style="font-size:12px; color:var(--text-subtle);">No tickets assigned to this batch yet.</span>'
                    }
                  </div>
                `
                    : ""
                }
              </article>
            `;
        })
        .join("");
    }

    $("unbatchedCount").textContent = String(unbatched.length);
    $("unbatchedSection").classList.toggle(
      "collapsed",
      state.unbatchedCollapsed,
    );
    $("unbatchedHeader").setAttribute(
      "aria-expanded",
      String(!state.unbatchedCollapsed),
    );
    $("unbatchedChevron").style.transform = state.unbatchedCollapsed
      ? "rotate(-90deg)"
      : "rotate(0deg)";

    const unbatchedListEl = $("unbatchedList");
    if (unbatched.length === 0) {
      unbatchedListEl.innerHTML = `<span style="font-size:12px; color:var(--text-subtle); padding:4px 0;">All tickets are assigned to batches.</span>`;
    } else {
      unbatchedListEl.innerHTML = unbatched
        .map((t) => renderBacklogTicketRowHtml(t, batches))
        .join("");
    }

    // Batch card action listeners
    batchesListEl.querySelectorAll("[data-open-batch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedBatchId = btn.getAttribute("data-open-batch");
        setActiveView("tickets");
      });
    });

    batchesListEl.querySelectorAll("[data-toggle-batch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const bid = btn.getAttribute("data-toggle-batch");
        state.expandedBatchIds[bid] = !state.expandedBatchIds[bid];
        renderBacklogView();
      });
    });

    batchesListEl.querySelectorAll("[data-edit-batch]").forEach((btn) => {
      btn.addEventListener("click", () =>
        openBatchModal(btn.getAttribute("data-edit-batch")),
      );
    });

    batchesListEl.querySelectorAll("[data-delete-batch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const bid = btn.getAttribute("data-delete-batch");
        const proj = getActiveProject();
        const batch = getProjectBatches().find((b) => b.id === bid);
        if (!proj || !batch) return;
        const batchLabel = formatBatchLabel(batch);
        openConfirmDialog(
          "Delete Batch",
          `Delete "${batchLabel}"? Its tickets will return to Unbatched.`,
          "Delete Batch",
          true,
          () => {
            state.tickets.forEach((t) => {
              if (t.batchId === bid) {
                t.batchId = null;
                t.updated = todayStr();
                t.activity.push({
                  text: `Returned to Unbatched (deleted ${batchLabel})`,
                  time: nowTimeStr(),
                });
              }
            });
            proj.batches = proj.batches.filter((b) => b.id !== bid);
            if (state.selectedBatchId === bid) {
              state.selectedBatchId = "all";
            }
            renderBacklogView();
            renderTicketGrid();
            showToast(`Deleted ${batchLabel}.`);
          },
        );
      });
    });

    // Ticket row click & custom batch dropdown listeners across Backlog
    $("backlogView")
      .querySelectorAll("[data-open-ticket]")
      .forEach((el) => {
        const tid = el.getAttribute("data-open-ticket");
        el.addEventListener("click", () => openTicketDetail(tid));
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openTicketDetail(tid);
          }
        });
      });

    function closeAllBacklogMenus(exceptMenu = null) {
      $("backlogView")
        .querySelectorAll(".backlog-batch-menu.open")
        .forEach((m) => {
          if (m !== exceptMenu) {
            m.classList.remove("open");
            const trig = m.parentElement.querySelector(
              ".backlog-batch-trigger",
            );
            if (trig) trig.setAttribute("aria-expanded", "false");
          }
        });
      $("backlogView")
        .querySelectorAll(".menu-open")
        .forEach((el) => {
          if (!exceptMenu || !el.contains(exceptMenu)) {
            el.classList.remove("menu-open");
          }
        });
    }

    $("backlogView")
      .querySelectorAll("[data-move-ticket-batch]")
      .forEach((dropdown) => {
        const tid = dropdown.getAttribute("data-move-ticket-batch");
        const trigger = dropdown.querySelector(".backlog-batch-trigger");
        const triggerLabel = dropdown.querySelector(
          ".backlog-batch-trigger-label",
        );
        const menu = dropdown.querySelector(".backlog-batch-menu");

        trigger.addEventListener("click", (e) => {
          e.stopPropagation();
          const willOpen = !menu.classList.contains("open");
          closeAllBacklogMenus(willOpen ? menu : null);
          if (willOpen) {
            const rect = trigger.getBoundingClientRect();
            menu.classList.toggle(
              "drop-up",
              rect.bottom + 210 > window.innerHeight - 20,
            );
          }
          menu.classList.toggle("open", willOpen);
          trigger.setAttribute("aria-expanded", String(willOpen));

          const rowEl = dropdown.closest(".backlog-ticket-row");
          const cardEl = dropdown.closest(".batch-card");
          const unbatchedEl = dropdown.closest(".unbatched-section");
          if (rowEl) rowEl.classList.toggle("menu-open", willOpen);
          if (cardEl) cardEl.classList.toggle("menu-open", willOpen);
          if (unbatchedEl) unbatchedEl.classList.toggle("menu-open", willOpen);
        });

        menu.querySelectorAll("[data-batch-choice]").forEach((optBtn) => {
          optBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const nextBatchId =
              optBtn.getAttribute("data-batch-choice") || null;
            closeAllBacklogMenus();

            const t = state.tickets.find((item) => item.id === tid);
            if (!t || (t.batchId || null) === nextBatchId) return;

            const batch = nextBatchId
              ? getProjectBatches().find((b) => b.id === nextBatchId)
              : null;
            if (triggerLabel) {
              triggerLabel.textContent = batch
                ? formatBatchLabel(batch)
                : "Unbatched";
            }

            const row = dropdown.closest(".backlog-ticket-row");
            const badge = row
              ? row.querySelector(`[data-backlog-badge="${tid}"]`)
              : null;

            const commitMove = () => {
              t.batchId = nextBatchId;
              t.updated = todayStr();
              t.activity.push({
                text: batch
                  ? `Assigned to ${formatBatchLabel(batch)}`
                  : "Moved to Unbatched",
                time: nowTimeStr(),
              });
              renderBacklogView();
              renderTicketGrid();
              showToast(
                batch
                  ? `${t.id} assigned to ${formatBatchLabel(batch)}.`
                  : `${t.id} moved to Unbatched.`,
                "success",
              );
            };

            if (badge && row) {
              trigger.disabled = true;
              badge.classList.remove("fading");
              badge.style.display = "inline-flex";
              badge.innerHTML = '<span class="drop-spinner"></span>';
              setTimeout(() => {
                badge.innerHTML = `
                    <span class="drop-check-circle" aria-label="Assigned">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    </span>
                  `;
                setTimeout(() => {
                  row.classList.add("is-assigning-out");
                  setTimeout(commitMove, 220);
                }, 650);
              }, 320);
            } else {
              commitMove();
            }
          });
        });
      });
  }

  // -----------------------------------------------------------------------
  // Account Login / Create Account / Logout Modal
  // -----------------------------------------------------------------------
  function openAuthModal(mode = "login") {
    const titleEl = $("authModalTitle");
    const subtitleEl = $("authModalSubtitle");
    const bodyEl = $("authModalBody");

    const eyeOpenSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`;
    const eyeOffSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>`;

    const bindPasswordToggles = () => {
      bodyEl.querySelectorAll(".password-toggle-btn").forEach((toggleBtn) => {
        toggleBtn.addEventListener("click", () => {
          const targetId = toggleBtn.getAttribute("data-target");
          const input = $(targetId);
          if (!input) return;
          const isHidden = input.type === "password";
          input.type = isHidden ? "text" : "password";
          toggleBtn.setAttribute(
            "aria-label",
            isHidden ? "Hide password" : "Show password",
          );
          toggleBtn.setAttribute("aria-pressed", String(isHidden));
          toggleBtn.innerHTML = isHidden ? eyeOffSvg : eyeOpenSvg;
        });
      });
    };

    const renderAuthContent = (activeMode) => {
      const brandTop = document.querySelector(
        "#authModalBackdrop .auth-brand-top",
      );
      [bodyEl, titleEl, brandTop].forEach((el) => {
        if (!el) return;
        el.classList.remove("auth-swap-anim");
        void el.offsetWidth;
        el.classList.add("auth-swap-anim");
      });
      if (state.account.loggedIn) {
        titleEl.textContent = "Your account";
        if (subtitleEl)
          subtitleEl.textContent = "Manage your active ticketConfig session.";
        bodyEl.innerHTML = `
              <div style="display:flex; flex-direction:column; gap:16px; padding:18px; border-radius:12px; background:var(--bg-subtle); border:1px solid var(--border-default);">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:12px;">
                  <div>
                    <div style="font-size:15px; font-weight:700; color:var(--text-primary);">${escapeHtml(state.account.name || "Signed in user")}</div>
                    <div style="font-size:13px; color:var(--text-muted); margin-top:2px;">${escapeHtml(state.account.email || "")}</div>
                  </div>
                  <span class="status-badge status-done">Signed In</span>
                </div>
                <div>
                  <button type="button" class="btn btn-secondary" id="authLogoutBtn">Log Out</button>
                </div>
              </div>
            `;
        $("authLogoutBtn").addEventListener("click", () => {
          state.account.loggedIn = false;
          renderHeaderAndMeta();
          closeModal("authModalBackdrop");
          showToast("Signed out.");
        });
        return;
      }

      if (activeMode === "login") {
        if ($("authBrandWelcome"))
          $("authBrandWelcome").textContent = "Welcome back";
        if ($("authBrandSub")) $("authBrandSub").style.display = "none";
        titleEl.textContent = "Sign in to your account";
        if (subtitleEl) {
          subtitleEl.textContent = "";
          subtitleEl.style.display = "none";
        }
        bodyEl.innerHTML = `
              <div class="form-field">
                <input type="email" class="input-control" id="authLoginEmail" placeholder="Email" aria-label="Email" value="${escapeHtml(state.account.email || "")}" required />
                <span class="field-error" id="authLoginEmailError">Enter a valid email address.</span>
              </div>
              <div class="form-field">
                <div class="password-input-wrap">
                  <input type="password" class="input-control" id="authLoginPassword" placeholder="Password" aria-label="Password" required />
                  <button type="button" class="password-toggle-btn" data-target="authLoginPassword" aria-label="Show password" aria-pressed="false">${eyeOpenSvg}</button>
                </div>
                <span class="field-error" id="authLoginPasswordError">Password must be at least 8 characters.</span>
              </div>
              <div style="display:flex; align-items:center; gap:10px; margin-top:4px;">
                <button type="button" class="btn btn-primary auth-primary-btn" id="authLoginSubmitBtn">Sign in</button>
                <span class="drop-placement-badge" id="authLoginBadge" style="display:none;"></span>
              </div>
              <div class="auth-switch-row">
                Don't have an account?<button type="button" class="auth-switch-link" data-auth-tab="signup">Create account</button>
              </div>
            `;

        bodyEl.querySelectorAll("[data-auth-tab]").forEach((tab) => {
          tab.addEventListener("click", () =>
            renderAuthContent(tab.getAttribute("data-auth-tab")),
          );
        });
        bindPasswordToggles();

        const clearAuthErr = (id, errId) => {
          $(id).addEventListener("input", () => {
            $(id).classList.remove("is-invalid");
            $(errId).classList.remove("visible");
          });
        };
        clearAuthErr("authLoginEmail", "authLoginEmailError");
        clearAuthErr("authLoginPassword", "authLoginPasswordError");

        $("authLoginSubmitBtn").addEventListener("click", () => {
          const email = $("authLoginEmail").value.trim();
          const password = $("authLoginPassword").value;
          let valid = true;
          if (!email || !email.includes("@") || !email.includes(".")) {
            $("authLoginEmail").classList.add("is-invalid");
            $("authLoginEmailError").textContent = !email
              ? "Email is required."
              : "Email must include @ and .";
            $("authLoginEmailError").classList.add("visible");
            valid = false;
          }
          if (!password || password.length < 8) {
            $("authLoginPassword").classList.add("is-invalid");
            $("authLoginPasswordError").textContent = !password
              ? "Password is required."
              : "Password must be at least 8 characters.";
            $("authLoginPasswordError").classList.add("visible");
            valid = false;
          }
          if (!valid) return;

          const btn = $("authLoginSubmitBtn");
          const badge = $("authLoginBadge");
          btn.disabled = true;
          badge.style.display = "inline-flex";
          badge.innerHTML = '<span class="drop-spinner"></span>';

          setTimeout(() => {
            badge.innerHTML = `
                  <span class="drop-check-circle" aria-label="Signed in">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </span>
                `;
            setTimeout(() => {
              const fallbackName = state.account.name || email.split("@")[0];
              state.account = {
                ...state.account,
                created: true,
                loggedIn: true,
                name: fallbackName,
                email,
                password,
              };
              completeOnboardingStep("account");
              renderHeaderAndMeta();
              closeModal("authModalBackdrop");
              showToast(`Signed in as ${fallbackName}.`, "success");
            }, 650);
          }, 320);
        });
      } else {
        if ($("authBrandWelcome"))
          $("authBrandWelcome").textContent = "Welcome";
        if ($("authBrandSub")) {
          $("authBrandSub").textContent =
            "ticketConfig is a modern task management tool, built for the ai era";
          $("authBrandSub").style.display = "block";
        }
        titleEl.textContent = "Create your account";
        if (subtitleEl) {
          subtitleEl.textContent = "";
          subtitleEl.style.display = "none";
        }
        const firstNameVal = state.account.firstName || "";
        const lastNameVal = state.account.lastName || "";
        bodyEl.innerHTML = `
              <div class="form-row">
                <div class="form-field">
                  <input type="text" class="input-control" id="authFirstName" placeholder="First name" aria-label="First name" value="${escapeHtml(firstNameVal)}" required />
                  <span class="field-error" id="authFirstNameError">First name is required.</span>
                </div>
                <div class="form-field">
                  <input type="text" class="input-control" id="authLastName" placeholder="Last name" aria-label="Last name" value="${escapeHtml(lastNameVal)}" required />
                  <span class="field-error" id="authLastNameError">Last name is required.</span>
                </div>
              </div>
              <div class="form-field">
                <input type="email" class="input-control" id="authSignupEmail" placeholder="Email" aria-label="Email" value="${escapeHtml(state.account.email || "")}" required />
                <span class="field-error" id="authSignupEmailError">Enter a valid email address.</span>
              </div>
              <div class="form-field">
                <div class="password-input-wrap">
                  <input type="password" class="input-control" id="authSignupPassword" placeholder="Password (min 8 characters)" aria-label="Password" required />
                  <button type="button" class="password-toggle-btn" data-target="authSignupPassword" aria-label="Show password" aria-pressed="false">${eyeOpenSvg}</button>
                </div>
                <span class="field-error" id="authSignupPasswordError">Password must be at least 8 characters.</span>
              </div>
              <div class="form-field">
                <div class="password-input-wrap">
                  <input type="password" class="input-control" id="authSignupConfirmPassword" placeholder="Confirm password" aria-label="Confirm password" required />
                  <button type="button" class="password-toggle-btn" data-target="authSignupConfirmPassword" aria-label="Show password" aria-pressed="false">${eyeOpenSvg}</button>
                </div>
                <span class="field-error" id="authSignupConfirmPasswordError">Passwords must match.</span>
              </div>
              <div style="margin-top:4px;">
                <button type="button" class="btn btn-primary auth-primary-btn" id="authSignupBtn">Create account</button>
              </div>
              <div class="confirm-account-box" id="authConfirmBox" style="display:none;">
                <div class="form-field">
                  <input type="text" class="input-control" id="authConfirmCode" placeholder="Verification code" aria-label="Verification code" required />
                  <span class="field-error" id="authConfirmCodeError">Verification code is required.</span>
                </div>
                <div style="display:flex; align-items:center; gap:10px;">
                  <button type="button" class="btn btn-primary" id="authConfirmBtn">Confirm</button>
                  <span class="drop-placement-badge" id="authConfirmBadge" style="display:none;"></span>
                </div>
              </div>
              <div class="auth-switch-row">
                Already have an account?<button type="button" class="auth-switch-link" data-auth-tab="login">Sign in</button>
              </div>
            `;

        bodyEl.querySelectorAll("[data-auth-tab]").forEach((tab) => {
          tab.addEventListener("click", () =>
            renderAuthContent(tab.getAttribute("data-auth-tab")),
          );
        });
        bindPasswordToggles();

        const clearSignupErr = (id, errId) => {
          $(id).addEventListener("input", () => {
            $(id).classList.remove("is-invalid");
            $(errId).classList.remove("visible");
          });
        };
        clearSignupErr("authFirstName", "authFirstNameError");
        clearSignupErr("authLastName", "authLastNameError");
        clearSignupErr("authSignupEmail", "authSignupEmailError");
        clearSignupErr("authSignupPassword", "authSignupPasswordError");
        clearSignupErr(
          "authSignupConfirmPassword",
          "authSignupConfirmPasswordError",
        );
        clearSignupErr("authConfirmCode", "authConfirmCodeError");

        const flagSignupErr = (id, errId, msg) => {
          $(id).classList.add("is-invalid");
          $(errId).textContent = msg;
          $(errId).classList.add("visible");
        };

        $("authSignupBtn").addEventListener("click", () => {
          const firstName = $("authFirstName").value.trim();
          const lastName = $("authLastName").value.trim();
          const email = $("authSignupEmail").value.trim();
          const password = $("authSignupPassword").value;
          const confirmPassword = $("authSignupConfirmPassword").value;
          let valid = true;
          if (!firstName) {
            flagSignupErr(
              "authFirstName",
              "authFirstNameError",
              "First name is required.",
            );
            valid = false;
          }
          if (!lastName) {
            flagSignupErr(
              "authLastName",
              "authLastNameError",
              "Last name is required.",
            );
            valid = false;
          }
          if (!email || !email.includes("@") || !email.includes(".")) {
            flagSignupErr(
              "authSignupEmail",
              "authSignupEmailError",
              !email ? "Email is required." : "Email must include @ and .",
            );
            valid = false;
          }
          if (!password || password.length < 8) {
            flagSignupErr(
              "authSignupPassword",
              "authSignupPasswordError",
              !password
                ? "Password is required."
                : "Password must be at least 8 characters.",
            );
            valid = false;
          }
          if (!confirmPassword || confirmPassword !== password) {
            flagSignupErr(
              "authSignupConfirmPassword",
              "authSignupConfirmPasswordError",
              !confirmPassword
                ? "Please confirm your password."
                : "Passwords do not match.",
            );
            valid = false;
          }
          if (!valid) return;
          state.account = {
            ...state.account,
            firstName,
            lastName,
            name: `${firstName} ${lastName}`,
            email,
            password,
          };
          $("authConfirmBox").style.display = "flex";
          setTimeout(() => $("authConfirmCode").focus(), 40);
        });

        $("authConfirmBtn").addEventListener("click", () => {
          const code = $("authConfirmCode").value.trim();
          if (!code) {
            flagSignupErr(
              "authConfirmCode",
              "authConfirmCodeError",
              "Verification code is required.",
            );
            return;
          }
          const btn = $("authConfirmBtn");
          const badge = $("authConfirmBadge");
          btn.disabled = true;
          badge.style.display = "inline-flex";
          badge.innerHTML = '<span class="drop-spinner"></span>';

          setTimeout(() => {
            badge.innerHTML = `
                  <span class="drop-check-circle" aria-label="Confirmed">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </span>
                `;
            setTimeout(() => {
              state.account = {
                ...state.account,
                created: true,
                loggedIn: true,
                confirmed: true,
                confirmCode: code,
              };
              completeOnboardingStep("account");
              renderHeaderAndMeta();
              closeModal("authModalBackdrop");
              showToast(
                `Account confirmed for ${state.account.name}.`,
                "success",
              );
            }, 750);
          }, 320);
        });
      }
    };

    renderAuthContent(mode);
    openModal("authModalBackdrop");
  }

  if ($("headerProfileBtn")) {
    $("headerProfileBtn").addEventListener("click", () =>
      openAuthModal("login"),
    );
  }

  function renderProjectsGrid() {
    $("projectsCountLabel").textContent =
      `${state.projects.length} connected ${state.projects.length === 1 ? "repository" : "repositories"}`;
    projects.render(
      createElement(ProjectsGrid, {
        items: state.projects,
        current: state.activeProjectId,
        open: switchToProject,
        detail: openProjectDetail,
        connect: () => {
          $("connectProjectForm").reset();
          $("newProjRepoError").classList.remove("visible");
          openModal("connectProjectBackdrop");
        },
      }),
    );
  }
  function openProjectDetail(projectId) {
    const p = state.projects.find((proj) => proj.id === projectId);
    if (!p) return;
    state.detailProjectId = p.id;
    $("projectDetailTitle").textContent = p.name;
    $("projectDetailRepoSubtitle").textContent = p.repo;
    $("projDetailRepo").textContent = p.repo;
    $("projDetailBranch").textContent = p.branch;
    $("projDetailFolder").textContent = p.folder;
    $("projDetailSynced").textContent = p.lastSynced || "Never";

    const statuses = ["To Do", "In Progress", "Done", "Closed"];
    $("projDetailStats").innerHTML = statuses
      .map((st) => {
        const count = p.tickets.filter((t) => t.status === st).length;
        return `<span class="status-badge ${statusClass(st)}">${escapeHtml(st)}: ${count}</span>`;
      })
      .join("");

    openModal("projectDetailBackdrop");
  }

  $("projDetailOpenBtn").addEventListener("click", () => {
    if (!state.detailProjectId) return;
    closeModal("projectDetailBackdrop");
    switchToProject(state.detailProjectId);
  });

  $("connectProjectForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const repoInput = $("newProjRepoInput").value.trim();
    if (!repoInput) {
      $("newProjRepoError").classList.add("visible");
      return;
    }
    $("newProjRepoError").classList.remove("visible");

    const branch = $("newProjBranchInput").value.trim() || "main";
    let folder = $("newProjFolderInput").value.trim() || "tickets/";
    if (!folder.endsWith("/")) folder += "/";

    const shortName = repoInput.includes("/")
      ? repoInput.split("/").pop()
      : repoInput;
    const newProj = {
      id: "proj_" + Date.now(),
      name: shortName,
      repo: repoInput,
      branch,
      folder,
      lastSynced: "Just now",
      batches: [],
      nextBatchNum: 1,
      nextTicketNum: 2,
      tickets: [
        {
          id: "00001",
          title: `Initialize ${shortName} ticket workflow`,
          type: "Feature",
          status: "To Do",
          batchId: null,
          blocker: null,
          execution: { state: "Idle", agentId: null },
          testResult: "Not run",
          created: todayStr(),
          updated: todayStr(),
          description: `Initial ticket synced from ${repoInput} (${branch}).`,
          acceptanceCriteria: [
            { text: `Verify ${folder} directory structure`, done: false },
          ],
          notes: "",
          activity: [{ text: "Project connected", time: nowTimeStr() }],
        },
      ],
    };

    state.projects.push(newProj);
    closeModal("connectProjectBackdrop");
    renderProjectsGrid();
    showToast(`Connected project ${repoInput}.`, "success");
  });

  // Sitewide hover tooltip fallback for any icon-only buttons (e.g. modal close, collapse)
  document
    .querySelectorAll("button[aria-label], a[aria-label]")
    .forEach((el) => {
      if (
        !el.hasAttribute("data-tooltip") &&
        !el.classList.contains("ticket-card")
      ) {
        const label = el.getAttribute("aria-label");
        if (label) {
          el.setAttribute("data-tooltip", label);
          if (el.closest(".modal-header")) {
            el.setAttribute("data-tooltip-pos", "left");
          }
        }
      }
    });

  // Backlog controls & Batch form
  $("newBatchBtn").addEventListener("click", () => openBatchModal());
  $("backlogNewTicketBtn").addEventListener("click", () =>
    openCreateTicketModal(),
  );

  $("unbatchedHeader").addEventListener("click", () => {
    state.unbatchedCollapsed = !state.unbatchedCollapsed;
    renderBacklogView();
  });

  $("unbatchedHeader").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      state.unbatchedCollapsed = !state.unbatchedCollapsed;
      renderBacklogView();
    }
  });

  $("batchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const proj = getActiveProject();
    if (!proj) return;

    const name = $("batchNameInput").value.trim();
    const description = $("batchDescInput").value.trim();

    if (!name) {
      $("batchNameError").classList.add("visible");
      return;
    }
    $("batchNameError").classList.remove("visible");

    if (state.editingBatchId) {
      const batch = getProjectBatches().find(
        (b) => b.id === state.editingBatchId,
      );
      if (batch) {
        batch.name = name;
        batch.description = description;
        showToast(`Updated ${formatBatchLabel(batch)}.`, "success");
      }
    } else {
      if (!Array.isArray(proj.batches)) proj.batches = [];
      const code = nextProjectBatchCode(proj);
      const newId = `batch_${code}`;
      const newBatch = { id: newId, code, name, description };
      proj.batches.push(newBatch);
      showToast(`Created ${formatBatchLabel(newBatch)}.`, "success");
    }

    closeModal("batchModalBackdrop");
    renderTicketGrid();
    if (state.activeView === "backlog") renderBacklogView();
  });

  $("navDashboardBtn").addEventListener("click", () => {
    setActiveView("tickets");
  });

  $("brandLink").addEventListener("click", (e) => {
    e.preventDefault();
    setActiveView("tickets");
  });

  $("navBacklogBtn").addEventListener("click", () => {
    setActiveView("backlog");
  });

  $("navProjectsBtn").addEventListener("click", () => {
    setActiveView("projects");
  });

  // -----------------------------------------------------------------------
  // Initial Render
  // -----------------------------------------------------------------------
  renderHeaderAndMeta();
  renderTicketGrid();
  renderOnboardingCard();
}
