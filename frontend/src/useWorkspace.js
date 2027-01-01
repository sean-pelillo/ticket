/* global window,document,navigator,structuredClone,HTMLElement */
import { useState, useEffect } from "react";
import { initialState, selectors, ONBOARDING_STEPS } from "./model";

const date = () => new Date().toISOString().slice(0, 10);
const stamp = () => new Date().toISOString().slice(0, 16).replace("T", " ");
const route = () =>
  ["projects", "backlog"].includes(window.location.hash.slice(1))
    ? window.location.hash.slice(1)
    : "tickets";
export function useWorkspace() {
  const [s, set] = useState(() => ({ ...initialState(), activeView: route() }));
  function patch(values) {
    set((prev) => ({ ...prev, ...values }));
  }
  /** @param {(draft:ReturnType<typeof initialState>)=>void} fn */
  function update(fn) {
    set((prev) => {
      const next = structuredClone(prev);
      fn(next);
      return next;
    });
  }
  const { project, batches, batch, list, label, lock, ...helpers } =
    selectors(s);
  if (!project) throw new Error("Missing active project");
  const f = s.fields,
    g = s.github,
    t = s.tickets.find((x) => x.id === s.activeTicketId),
    top = s.dialogs.at(-1);
  const agents = s.agents.filter((a) => a.connected);
  const unbatched = s.tickets.filter(
    (x) => !batches.some((b) => b.id === x.batchId),
  );
  const scope = batch
    ? s.tickets.filter((x) => x.batchId === batch.id)
    : s.selectedBatchId === "unbatched"
      ? unbatched
      : s.tickets;
  const blocked = lock(batch).blockingBatch;
  const connected = s.account.loggedIn;
  const steps = ONBOARDING_STEPS;
  const count = steps.filter((x) => s.onboarding.steps[x.id]).length;
  const notify = (notice) => patch({ notice });
  function open(id, values = {}) {
    patch({ dialogs: [...s.dialogs, id], menu: "", error: "", ...values });
  }
  function close() {
    set((prev) => ({
      ...prev,
      dialogs: prev.dialogs.slice(0, -1),
      menu: "",
      error: "",
      confirm: null,
      step: prev.step === "account" ? "" : prev.step,
      activeTicketId:
        prev.dialogs.at(-1) === "ticketDetailBackdrop"
          ? null
          : prev.activeTicketId,
    }));
  }
  function go(view) {
    if (route() !== view) window.history.pushState(null, "", "#" + view);
    patch({ activeView: view, dialogs: [], menu: "", step: "" });
  }
  useEffect(() => {
    function change() {
      patch({ activeView: route(), dialogs: [], menu: "" });
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    if (!s.notice) return;
    const timer = window.setTimeout(() => patch({ notice: "" }), 3500);
    return () => window.clearTimeout(timer);
  }, [s.notice]);
  useEffect(() => {
    document.body.classList.toggle("onboarding-pane-open", !!s.step);
    return () => document.body.classList.remove("onboarding-pane-open");
  }, [s.step]);
  useEffect(() => {
    if (!top) return;
    const previous = document.activeElement;
    const dialog = top && document.getElementById(top);
    const first = dialog?.querySelector("button,input");
    if (first instanceof HTMLElement) first.focus();
    return () => {
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [top]);
  useEffect(() => {
    const dialog = top && document.getElementById(top);
    function key(e) {
      if (e.key === "Escape") {
        if (s.menu) patch({ menu: "" });
        else if (top) close();
        else patch({ step: "", aiFloatingOpen: false });
      }
      if (dialog && e.key === "Tab") {
        const controls = [
          ...dialog.querySelectorAll("input,button,textarea,select,a[href]"),
        ].filter(
          (el) =>
            el instanceof HTMLElement &&
            !el.matches(":disabled") &&
            el.getClientRects().length,
        );
        if (document.activeElement === controls.at(e.shiftKey ? 0 : -1)) {
          e.preventDefault();
          const next = controls.at(e.shiftKey ? -1 : 0);
          if (next instanceof HTMLElement) next.focus();
        }
      }
    }
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
    };
  }, [top, s.menu]);
  useEffect(() => {
    if (!s.menu) return;
    function outside(e) {
      if (
        !e.target.closest(
          "#batchSelectorPopover,#batchSelectorBtn,.backlog-batch-dropdown,#detailMoreBtn",
        )
      )
        patch({ menu: "" });
    }
    document.addEventListener("click", outside);
    return () => document.removeEventListener("click", outside);
  }, [s.menu]);
  function field(id, fallback = "") {
    return {
      value: f[id] ?? fallback,
      onChange: (e) =>
        patch({ fields: { ...f, [id]: e.target.value }, error: "" }),
    };
  }
  function complete(id) {
    update((d) => {
      d.onboarding.steps[id] = true;
      if (d.step === id)
        d.step =
          steps
            .slice(steps.findIndex((x) => x.id === id) + 1)
            .find((x) => !d.onboarding.steps[x.id])?.id || "";
    });
  }
  function selectBatch(id) {
    patch({
      selectedBatchId: id,
      menu: "",
      batchSearchQuery: "",
      filters: { search: "" },
      searchOpen: false,
    });
    go("tickets");
  }
  function switchProject(id) {
    const p = s.projects.find((x) => x.id === id);
    patch({
      activeProjectId: id,
      activeTicketId: null,
      fields: {},
      tickets: p.tickets,
      selectedBatchId: selectors({
        ...s,
        activeProjectId: id,
        tickets: p.tickets,
      }).getDefaultBatchIdForProject(),
      expandedBatchIds: {},
      filters: { search: "" },
      github: {
        ...g,
        authenticated: true,
        connected: true,
        repo: p.repo,
        branch: p.branch,
        folder: p.folder,
        lastSynced: p.lastSynced,
      },
      settings: { ...s.settings, defaultFolder: p.folder },
    });
    go("tickets");
  }
  function detail(id) {
    open("ticketDetailBackdrop", {
      activeTicketId: id,
      editing: false,
      verified: false,
      executeMode: "start",
      fields: {
        executeAgentSelect: agents.find(
          (a) => a.id === s.settings.defaultAgentId,
        )?.id,
      },
      assistant: false,
    });
  }
  function editTicket(x, changes, text, index) {
    if (
      changes.status &&
      changes.status !== x.status &&
      changes.status !== "To Do" &&
      lock(batches.find((b) => b.id === x.batchId)).locked
    ) {
      notify("Complete the previous batch first.");
      return false;
    }
    if (changes.status === "Closed" && (changes.blocker ?? x.blocker)) {
      notify("Resolve the blocker before closing.");
      return false;
    }
    const time = stamp();
    update((d) => {
      const item = d.tickets.find((y) => y.id === x.id);
      Object.assign(item, changes, { updated: date() });
      item.activity.push({ text, time });
      d.verified = false;
      if (index !== undefined) {
        const group = selectors(d).list.filter(
          (y) => y !== item && y.status === item.status,
        );
        group.splice(index, 0, item);
        group.forEach((y, i) => (y.order = i));
        d.justDroppedTicketId = item.id;
      }
    });
    return true;
  }
  useEffect(() => {
    if (!s.justDroppedTicketId) return;
    const timer = window.setTimeout(
      () => patch({ justDroppedTicketId: null }),
      900,
    );
    return () => window.clearTimeout(timer);
  }, [s.justDroppedTicketId]);
  function create() {
    open("createTicketBackdrop", { fields: {}, criteria: [] });
  }
  function saveTicket(edit) {
    const prefix = edit ? "edit" : "create",
      title = f[prefix + "TitleInput"]?.trim(),
      description = f[prefix + "DescInput"]?.trim();
    if (!title || !description)
      return patch({ error: !title ? "Title" : "Desc" });
    const data = {
      title,
      description,
      status: f[prefix + "StatusSelect"] || "To Do",
      type: f[prefix + "TypeSelect"] || "Feature",
      acceptanceCriteria: s.criteria,
    };
    if (edit) {
      if (
        editTicket(
          t,
          { ...data, notes: f.editNotesInput, blocker: f.editBlockerInput },
          "Edited ticket",
        )
      )
        patch({ editing: false });
      return;
    }
    if (data.status !== "To Do" && blocked)
      return notify("Complete the previous batch first.");
    const id = String(project.nextTicketNum).padStart(5, "0");
    update((d) => {
      d.projects.find((p) => p.id === d.activeProjectId).nextTicketNum++;
      d.tickets.push({
        ...data,
        id,
        batchId: batch?.id || null,
        updated: date(),
        created: date(),
        notes: "",
        activity: [{ text: "Ticket created", time: stamp() }],
      });
      d.filters.search = "";
    });
    complete("ticket");
    close();
    notify("Created ticket " + id);
  }
  function startEdit() {
    patch({
      editing: true,
      menu: "",
      criteria: t.acceptanceCriteria,
      fields: {
        editTitleInput: t.title,
        editDescInput: t.description,
        editTypeSelect: t.type,
        editStatusSelect: t.status,
        editNotesInput: t.notes || "",
        editBlockerInput: t.blocker || "",
      },
    });
  }
  function addCriterion(id) {
    if (f[id]?.trim())
      patch({
        criteria: [...s.criteria, { text: f[id].trim(), done: false }],
        fields: { ...f, [id]: "" },
      });
  }
  function batchForm(b) {
    open("batchModalBackdrop", {
      batchId: b?.id,
      fields: {
        batchNameInput: b?.name || "",
        batchDescInput: b?.description || "",
      },
    });
  }
  const code = String(project.nextBatchNum).padStart(3, "0");
  function saveBatch() {
    const name = f.batchNameInput.trim(),
      description = f.batchDescInput.trim();
    if (!name) return patch({ error: "batch" });
    update((d) => {
      const p = d.projects.find((x) => x.id === d.activeProjectId);
      if (s.batchId)
        Object.assign(
          p.batches.find((x) => x.id === s.batchId),
          { name, description },
        );
      else {
        p.batches.push({ name, description, id: "batch_" + code, code });
        p.nextBatchNum++;
      }
    });
    close();
    notify("Batch saved");
  }
  function remove(kind, id) {
    open("confirmModalBackdrop", { confirm: { kind, id } });
  }
  function confirm() {
    const { kind, id } = s.confirm;
    update((d) => {
      if (kind === "ticket") {
        d.tickets.splice(
          d.tickets.findIndex((x) => x.id === id),
          1,
        );
        d.activeTicketId = null;
      } else {
        const p = d.projects.find((x) => x.id === s.activeProjectId);
        p.batches = p.batches.filter((b) => b.id !== id);
        d.tickets.forEach((x) => {
          if (x.batchId === id) x.batchId = null;
        });
        if (d.selectedBatchId === id) d.selectedBatchId = "all";
      }
      d.dialogs = [];
      d.confirm = null;
      d.notice = "Deleted " + kind;
    });
  }
  function configure(a) {
    patch({
      agentConfig: true,
      editingAgentId: a?.id,
      fields: {
        ...f,
        agentConfigName: a?.name || "",
        agentConfigCommand: a?.command || "",
        agentConfigDir: a?.directory || "",
        agentConfigMethod: a?.method || "Local CLI",
      },
      error: "",
    });
  }
  function saveAgent(enabled) {
    const name = f.agentConfigName.trim();
    if (enabled && (!name || !f.agentConfigCommand.trim()))
      return notify("Enter a name and command.");
    const id = s.editingAgentId || "custom-" + Date.now();
    update((d) => {
      let agent = d.agents.find((x) => x.id === id);
      if (!agent) {
        agent = {
          id,
          short: name.slice(0, 2).toUpperCase(),
          description: "Custom coding agent",
        };
        d.agents.push(agent);
      }
      Object.assign(agent, {
        name,
        command: f.agentConfigCommand,
        directory: f.agentConfigDir,
        method: f.agentConfigMethod,
        connected: enabled,
      });
      d.agentConfig = false;
    });
    if (enabled) complete("agent");
    notify(enabled ? "Agent connected (simulation)" : "Agent disconnected");
  }
  function connectProject() {
    const repo = f.newProjRepoInput?.trim();
    if (
      !/^[^/\s]+\/[^/\s]+$/.test(repo) ||
      s.projects.some((x) => x.repo === repo)
    )
      return patch({ error: "repo" });
    const id = "project-" + Date.now();
    update((d) =>
      d.projects.push({
        id,
        repo,
        name: repo.split("/")[1],
        branch: f.newProjBranchInput || "main",
        folder: f.newProjFolderInput || "tickets/",
        tickets: [],
        batches: [],
        nextBatchNum: 1,
        nextTicketNum: 1,
        lastSynced: null,
      }),
    );
    close();
    notify("Connected " + repo);
  }
  function connectRepo(repo, branch, folder) {
    const p = s.projects.find((x) => x.repo === repo);
    if (!p) return notify("Select an available project.");
    switchProject(p.id);
    update((d) => {
      Object.assign(d.github, {
        repo,
        branch,
        folder,
        authenticated: true,
        connected: true,
      });
      Object.assign(
        d.projects.find((x) => x.id === d.activeProjectId),
        { branch, folder },
      );
    });
    complete("repo");
  }
  function sync() {
    patch({ syncing: true });
    window.setTimeout(() => {
      update((d) => {
        d.syncing = false;
        const synced = stamp();
        if (d.activeProjectId === project.id) d.github.lastSynced = synced;
        d.projects.find((x) => x.id === project.id).lastSynced = synced;
      });
      notify("Sync complete (simulation)");
    }, 650);
  }
  const chatKey = s.activeProjectId + "/" + s.activeTicketId;
  function send(scoped, text) {
    if (!text.trim()) return;
    const reply = scoped
      ? helpers.buildTicketAiResponse(t, text)
      : helpers.buildSimulatedAiResponse(text);
    update((d) => {
      const messages = scoped ? (d.ticketChats[chatKey] ??= []) : d.messages;
      messages.push({ role: "user", text }, { role: "assistant", text: reply });
    });
  }
  const prompt = t ? helpers.generateExecutionPrompt(t, s.executeMode) : "";
  function run() {
    const agent =
      agents.find((x) => x.id === f.executeAgentSelect) || agents[0];
    if (!agent || lock(batches.find((b) => b.id === t.batchId)).locked)
      return notify("Check agent and batch availability.");
    if (
      editTicket(
        t,
        {
          status: "In Progress",
          execution: { state: "Running", agentId: agent.id },
        },
        "Sent task to " + agent.name + " (simulation)",
      )
    )
      notify("Task started (simulation)");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(f.executePromptTextarea ?? prompt);
      notify("Prompt copied");
    } catch {
      notify("Copy failed. Select and copy the prompt manually.");
    }
  }
  function mode(executeMode) {
    patch({ executeMode, fields: { ...f, executePromptTextarea: undefined } });
  }
  function setup(step) {
    patch({ step });
    if (step === "account") open("authModalBackdrop", { signup: true });
  }
  function signIn(account) {
    patch({ account: { ...account, loggedIn: true, created: true } });
    complete("account");
    close();
  }
  function assign(x, batchId) {
    editTicket(x, { batchId: batchId || null }, "Updated batch");
    patch({ menu: "" });
  }
  const selected = s.projects.find((x) => x.id === s.projectId) || project;
  return {
    s,
    f,
    project,
    batches,
    batch,
    list,
    label,
    lock,
    ...helpers,
    g,
    t,
    agents,
    unbatched,
    scope,
    blocked,
    connected,
    steps,
    count,
    patch,
    update,
    notify,
    open,
    close,
    go,
    field,
    complete,
    selectBatch,
    switchProject,
    detail,
    editTicket,
    create,
    saveTicket,
    startEdit,
    addCriterion,
    batchForm,
    code,
    saveBatch,
    remove,
    confirm,
    configure,
    saveAgent,
    connectProject,
    connectRepo,
    sync,
    send,
    chatKey,
    prompt,
    run,
    copy,
    mode,
    setup,
    signIn,
    assign,
    selected,
  };
}
