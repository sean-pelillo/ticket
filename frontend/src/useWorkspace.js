import { ticketFolder, folderHint } from "../../shared/folder";
import { ask } from "./ask";
/* global window,document,navigator,structuredClone,HTMLElement */
import { useState, useEffect, useRef } from "react";
import { initialState, selectors, ONBOARDING_STEPS } from "./model";
import {
  createBrowserAuth,
  signIn as authSignIn,
  signInWithGoogle as authSignInWithGoogle,
  signOut as authSignOut,
  signUp as authSignUp,
  requestPasswordReset as authRequestPasswordReset,
  updatePassword as authUpdatePassword,
  onAuthStateChange,
} from "./auth";
import { loadRuntimeConfig, accessToken, apiRequest, ApiError } from "./api";
import { mapWorkspace, statusToDb } from "./mappers";

const route = () =>
  ["projects", "backlog"].includes(window.location.hash.slice(1))
    ? window.location.hash.slice(1)
    : "tickets";

function defaultBatchId(project) {
  if (!project || !project.batches.length) return "all";
  const ordered = project.batches
    .slice()
    .sort((a, b) => (a.code || "").localeCompare(b.code || ""));
  return (ordered.find((b) => b.status !== "completed") || ordered[0]).id;
}

function githubFromProject(project, previous) {
  if (!project)
    return {
      ...previous,

      connected: false,
      repo: "",
      branch: "main",
      folder: "tickets/",
      lastSynced: null,
    };
  const connected = Boolean(project.repo);
  return {
    ...previous,

    connected,
    repo: project.repo,
    branch: project.branch,
    folder: project.folder,
    lastSynced: project.lastSynced,
  };
}

function accountFromUser(user) {
  const metadata = user.user_metadata || {};
  const firstName =
    typeof metadata.first_name === "string" ? metadata.first_name : "";
  const lastName =
    typeof metadata.last_name === "string" ? metadata.last_name : "";
  const name =
    (typeof metadata.full_name === "string" && metadata.full_name) ||
    [firstName, lastName].filter(Boolean).join(" ") ||
    (user.email ? user.email.split("@")[0] : "");
  return {
    created: true,
    loggedIn: true,
    firstName,
    lastName,
    name,
    email: user.email || "",
  };
}

function friendlyAuthError(error) {
  const message =
    error && typeof error === "object" && "message" in error
      ? String(error.message)
      : "Authentication failed";
  if (/invalid login credentials/i.test(message))
    return "Email or password is incorrect.";
  if (/email not confirmed/i.test(message))
    return "Check your email and confirm your account before signing in.";
  if (/already registered|already exists/i.test(message))
    return "An account with this email already exists. Sign in instead.";
  return message;
}

function onboardingStorageKey(userId) {
  return `ticketconfig:onboarding:${userId}`;
}

function readOnboarding(userId) {
  if (!userId || typeof window === "undefined") return null;
  try {
    const saved = JSON.parse(
      window.localStorage.getItem(onboardingStorageKey(userId)) || "null",
    );
    if (!saved || typeof saved !== "object") return null;
    const steps = {};
    for (const step of ONBOARDING_STEPS)
      steps[step.id] = Boolean(saved.steps?.[step.id]);
    return {
      agentSkipped: Boolean(saved.agentSkipped),
      resume: ONBOARDING_STEPS.some(
        (x) => x.id === saved.resume && x.id !== "account",
      )
        ? saved.resume
        : "",
      projectId: typeof saved.projectId === "string" ? saved.projectId : "",
      collapsed: Boolean(saved.collapsed),
      dismissed: Boolean(saved.dismissed),
      steps,
    };
  } catch {
    return null;
  }
}

function requestError(error) {
  if (error instanceof ApiError) {
    if (error.status === 401) return "Session expired. Sign in again.";
    if (error.message && error.message !== "Request failed")
      return error.message;
    if (error.status === 409)
      return "That change conflicts with the current batch state.";
    if (error.status === 404) return "That item no longer exists.";
    if (error.status === 400) return "Check the form and try again.";
    return "Request failed. Try again.";
  }
  if (error instanceof TypeError)
    return "Unable to reach the server. Check your connection and try again.";
  return error instanceof Error ? error.message : "Something went wrong.";
}

function hydrateState(prev, projects, preferredProjectId) {
  const active =
    projects.find(
      (p) => p.id === (preferredProjectId || prev.activeProjectId),
    ) ||
    projects[0] ||
    null;
  if (!active) {
    return {
      ...prev,
      projects,
      activeProjectId: "",
      step: ["folder", "ticket"].includes(prev.step) ? "repo" : prev.step,
      activeTicketId: null,
      tickets: [],
      selectedBatchId: "",
      activeView: "projects",
      github: githubFromProject(null, prev.github),
      loading: false,
      refreshing: false,
      backendError: "",
    };
  }
  let selectedBatchId = prev.selectedBatchId;
  if (!(
    selectedBatchId === "all" ||
    selectedBatchId === "unbatched" ||
    active.batches.some((b) => b.id === selectedBatchId)
  ))
    selectedBatchId = defaultBatchId(active);
  const activeTicketId = active.tickets.some(
    (t) => t.id === prev.activeTicketId,
  )
    ? prev.activeTicketId
    : null;
  return {
    ...prev,
    projects,
    activeProjectId: active.id,
    onboarding: {
      ...prev.onboarding,
      steps: {
        ...prev.onboarding.steps,
        github: prev.onboarding.steps.github || projects.some((p) => !!p.repo),
        repo: prev.onboarding.steps.repo || projects.some((p) => !!p.repo),
        ticket:
          prev.onboarding.steps.ticket ||
          projects.some((p) => p.tickets.length > 0),
      },
    },
    activeTicketId,
    tickets: active.tickets,
    selectedBatchId,
    github: githubFromProject(active, prev.github),
    settings: {
      ...prev.settings,
      defaultFolder: active.folder,
      defaultAgentId: active.defaultAgentId,
    },
    loading: false,
    refreshing: false,
    backendError: "",
  };
}

export function useWorkspace() {
  const [s, set] = useState(() => ({
    ...initialState(),
    activeView: route(),
  }));
  const clientRef = useRef(null);
  const userRef = useRef(undefined);
  const refreshingRef = useRef(false);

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

  async function fetchAndHydrate(preferredProjectId, quiet = false) {
    const client = clientRef.current;
    const requestedUser = userRef.current;
    if (!client || !requestedUser) return null;
    const token = await accessToken(client);
    if (userRef.current !== requestedUser) return null;
    if (!token) {
      await expireSession();
      return null;
    }
    try {
      const payload = await apiRequest("/api/workspace", { token });
      if (userRef.current !== requestedUser) return null;
      const projects = mapWorkspace(payload);
      if (!projects.length && window.location.hash !== "#projects")
        window.history.replaceState(null, "", "#projects");
      set((prev) => hydrateState(prev, projects, preferredProjectId));
      return projects;
    } catch (error) {
      if (userRef.current !== requestedUser) return null;
      if (error instanceof ApiError && error.status === 401) {
        await expireSession();
        return null;
      }
      const message = requestError(error);
      if (quiet) notify(message);
      else
        set((prev) => ({
          ...prev,
          loading: false,
          refreshing: false,
          backendError: message,
        }));
      return null;
    }
  }

  async function refreshWorkspace(options = {}) {
    if (refreshingRef.current || !clientRef.current || !userRef.current)
      return null;
    refreshingRef.current = true;
    set((prev) => ({ ...prev, refreshing: true }));
    try {
      return await fetchAndHydrate(undefined, options.quiet !== false);
    } finally {
      refreshingRef.current = false;
      set((prev) => ({ ...prev, refreshing: false }));
    }
  }

  async function expireSession(message = "Session expired. Sign in again.") {
    userRef.current = null;
    try {
      await clientRef.current?.auth.signOut({ scope: "local" });
    } catch {
      // The local session is cleared by the state reset below regardless.
    }
    set(() => ({
      ...initialState(),
      activeView: "projects",
      loading: false,
      authReady: true,
      notice: message,
    }));
  }

  function applySession(session) {
    const user = session?.user ?? null;
    const id = user?.id ?? null;
    if (id === userRef.current) {
      if (user) set((prev) => ({ ...prev, account: accountFromUser(user) }));
      return;
    }
    userRef.current = id;
    if (!user) {
      set((prev) => ({
        ...initialState(),
        activeView: "projects",
        loading: false,
        authReady: true,
        notice: prev.notice,
      }));
      return;
    }
    set(() => {
      const fresh = initialState();
      const saved = readOnboarding(id);
      return {
        ...fresh,
        activeView: route(),
        account: accountFromUser(user),
        activeProjectId: saved?.projectId || "",
        step: saved?.dismissed ? "" : saved?.resume || "",
        onboarding: {
          ...fresh.onboarding,
          ...(saved || {}),
          steps: {
            ...fresh.onboarding.steps,
            ...(saved?.steps || {}),
            account: true,
          },
        },
        authReady: true,
        loading: true,
      };
    });
    if (window.location.hash.startsWith("#github-")) {
      const success = window.location.hash === "#github-connected";
      window.history.replaceState(null, "", "#projects");
      set((prev) => ({
        ...prev,
        activeView: "projects",
        dialogs: ["github", "repo"].includes(prev.step)
          ? []
          : ["connectProjectBackdrop"],
        notice: success
          ? ""
          : "GitHub authorization did not finish. Try again.",
      }));
    }
    void fetchAndHydrate(undefined, false);
  }

  useEffect(() => {
    let active = true;
    let subscription;
    (async () => {
      try {
        const config = await loadRuntimeConfig();
        if (!active) return;
        const client = createBrowserAuth(
          config.supabaseUrl,
          config.supabasePublishableKey,
        );
        clientRef.current = client;
        subscription = onAuthStateChange(client, (event, session) => {
          if (!active) return;
          if (event === "PASSWORD_RECOVERY") {
            if (session) applySession(session);
            set((prev) => ({ ...prev, passwordRecovery: true }));
            return;
          }
          applySession(session);
        });
        const { data } = await client.auth.getSession();
        if (active) applySession(data.session ?? null);
      } catch (error) {
        if (active)
          set((prev) => ({
            ...prev,
            loading: false,
            authReady: true,
            backendError: requestError(error),
          }));
      }
    })();
    return () => {
      active = false;
      subscription?.unsubscribe();
    };
    // The client is created once for the lifetime of the workspace.
  }, []);

  useEffect(() => {
    const userId = userRef.current;
    if (
      !s.account.loggedIn ||
      !userId ||
      s.passwordRecovery ||
      typeof window === "undefined"
    )
      return;
    try {
      window.localStorage.setItem(
        onboardingStorageKey(userId),
        JSON.stringify({
          projectId: s.activeProjectId,
          resume: s.step,
          agentSkipped: s.onboarding.agentSkipped,
          collapsed: s.onboarding.collapsed,
          dismissed: s.onboarding.dismissed,
          steps: s.onboarding.steps,
        }),
      );
    } catch {
      // Onboarding progress is a convenience; storage may be unavailable.
    }
  }, [
    s.account.loggedIn,
    s.onboarding,
    s.passwordRecovery,
    s.step,
    s.activeProjectId,
  ]);

  useEffect(() => {
    if (!s.account.loggedIn) return;
    function refresh() {
      if (document.visibilityState === "visible")
        void refreshWorkspace({ quiet: true });
    }
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    const timer = window.setInterval(refresh, 10000);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
      window.clearInterval(timer);
    };
  }, [s.account.loggedIn]);

  async function accessTokenOrThrow() {
    const client = clientRef.current;
    if (!client) throw new ApiError(503, "Service is not configured");
    const token = await accessToken(client);
    if (!token) throw new ApiError(401, "Authentication required");
    return token;
  }

  async function runCommandFor(projectId, action, data) {
    const token = await accessTokenOrThrow();
    return apiRequest(`/api/projects/${projectId}/commands`, {
      method: "POST",
      token,
      body: { action, data },
    });
  }

  async function handleError(error) {
    if (error instanceof ApiError && error.status === 401) {
      await expireSession();
      return;
    }
    notify(requestError(error));
  }

  async function updateProject(projectId, changes, options = {}) {
    try {
      const token = await accessTokenOrThrow();
      await apiRequest(`/api/projects/${projectId}`, {
        method: "PATCH",
        token,
        body: changes,
      });
      return await fetchAndHydrate(options.preferredProjectId, true);
    } catch (error) {
      await handleError(error);
      return null;
    }
  }

  // Keep pending drops visible even if a background refresh arrives mid-save.
  const pendingDrops = Object.values(s.moveFeedback).filter(
    (m) => m.pending && m.positions,
  );
  const boardState = pendingDrops.length
    ? {
        ...s,
        tickets: s.tickets.map((ticket) => {
          let order = ticket.order;
          for (const drop of pendingDrops)
            order = drop.positions[ticket.dbId] ?? order;
          const move = s.moveFeedback[ticket.dbId];
          return {
            ...ticket,
            order,
            status: move?.pending && move.status ? move.status : ticket.status,
          };
        }),
      }
    : s;
  const { project, batches, batch, list, label, ...helpers } =
    selectors(boardState);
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
    if (!s.projects.length) view = "projects";
    if (route() !== view) window.history.pushState(null, "", "#" + view);
    patch({ activeView: view, dialogs: [], menu: "", step: "" });
  }
  useEffect(() => {
    function change() {
      patch({
        activeView: s.projects.length ? route() : "projects",
        dialogs: [],
        menu: "",
      });
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, [s.projects.length]);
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
  function selectField(id, fallback = "") {
    return {
      value: f[id] ?? fallback,
      onChange: (value) => patch({ fields: { ...f, [id]: value }, error: "" }),
    };
  }
  function complete(id) {
    update((d) => {
      d.onboarding.steps[id] = true;
      if (id === "agent") d.onboarding.agentSkipped = false;
      if (d.step === "github" && id === "github") d.step = "repo";
      else if (d.step === id)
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
    if (!p) return;
    patch({
      activeProjectId: id,
      activeTicketId: null,
      fields: {},
      tickets: p.tickets,
      selectedBatchId: defaultBatchId(p),
      expandedBatchIds: {},
      filters: { search: "" },
      github: githubFromProject(p, g),
      settings: {
        ...s.settings,
        defaultFolder: p.folder,
        defaultAgentId: p.defaultAgentId,
      },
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
  async function editTicket(x, changes, text, index) {
    if (!project) return false;
    const targetBatchId =
      changes.batchId !== undefined ? changes.batchId : x.batchId;
    const targetStatus = changes.status ?? x.status;
    const blocker = changes.blocker !== undefined ? changes.blocker : x.blocker;
    if (changes.status === "Closed" && blocker) {
      notify("Resolve the blocker before closing.");
      return false;
    }
    const data = { id: x.dbId, activity: text };
    if ("status" in changes)
      data.status = statusToDb[changes.status] || changes.status;
    if ("batchId" in changes) data.batch_id = changes.batchId || null;
    if ("acceptanceCriteria" in changes)
      data.acceptance_criteria = changes.acceptanceCriteria;
    if ("notes" in changes) data.notes = changes.notes ?? "";
    if ("blocker" in changes) data.blocker = changes.blocker || null;
    if ("type" in changes) data.type = changes.type;
    if ("title" in changes) data.title = changes.title;
    if ("description" in changes) data.description = changes.description;
    if ("execution" in changes) data.execution = changes.execution ?? null;
    if ("testResult" in changes) data.test_result = changes.testResult;
    if ("priority" in changes) data.priority = changes.priority;

    const moving = index !== undefined || "batchId" in changes;
    if (moving && s.moveFeedback[x.dbId]?.pending) return false;
    const feedback = {
      pending: true,
      ...("batchId" in changes ? { batchId: targetBatchId } : {}),
    };
    const moves = [];
    if (index !== undefined) {
      const targetItems = list
        .filter((item) => item.id !== x.id && item.status === targetStatus)
        .slice()
        .sort(
          (a, b) =>
            (a.order ?? Number.MAX_SAFE_INTEGER) -
              (b.order ?? Number.MAX_SAFE_INTEGER) || a.id.localeCompare(b.id),
        );
      targetItems.splice(index, 0, x);
      data.position = index;
      feedback.status = targetStatus;
      feedback.positions = Object.fromEntries(
        targetItems.map((item, i) => [item.dbId, i]),
      );
      targetItems.forEach((item, i) => {
        if (item.id !== x.id && item.order !== i)
          moves.push({ id: item.dbId, position: i, silent: true });
      });
    }
    if (moving)
      set((prev) => ({
        ...prev,
        moveFeedback: { ...prev.moveFeedback, [x.dbId]: feedback },
      }));
    let saved = false;
    try {
      await runCommandFor(project.id, "ticket.update", data);
      for (const move of moves)
        await runCommandFor(project.id, "ticket.update", move);
      let projects = await fetchAndHydrate(undefined, true);
      if (targetStatus === "Closed" && targetBatchId) {
        const current = projects?.find((p) => p.id === project.id);
        const target = current?.batches.find((b) => b.id === targetBatchId);
        const ticketItems =
          current?.tickets.filter((item) => item.batchId === targetBatchId) ||
          [];
        if (
          target &&
          target.status !== "completed" &&
          ticketItems.length &&
          ticketItems.every((item) => item.status === "Closed")
        ) {
          try {
            await runCommandFor(project.id, "batch.complete", {
              id: targetBatchId,
            });
            projects = await fetchAndHydrate(undefined, true);
          } catch (error) {
            await handleError(error);
          }
        }
      }
      patch({ verified: false });
      saved = Boolean(projects);
      return saved;
    } catch (error) {
      await handleError(error);
      if (!(error instanceof ApiError && error.status === 401))
        void fetchAndHydrate(undefined, true);
      return false;
    } finally {
      if (moving)
        set((prev) => {
          if (!prev.moveFeedback[x.dbId]) return prev;
          const moveFeedback = { ...prev.moveFeedback };
          if (saved)
            moveFeedback[x.dbId] = {
              pending: false,
              batchId: feedback.batchId,
            };
          else delete moveFeedback[x.dbId];
          return { ...prev, moveFeedback };
        });
    }
  }
  useEffect(() => {
    const completed = Object.keys(s.moveFeedback).filter(
      (id) => !s.moveFeedback[id].pending,
    );
    if (!completed.length) return;
    const timer = window.setTimeout(
      () =>
        set((prev) => {
          const moveFeedback = { ...prev.moveFeedback };
          for (const id of completed)
            if (!moveFeedback[id]?.pending) delete moveFeedback[id];
          return { ...prev, moveFeedback };
        }),
      1100,
    );
    return () => window.clearTimeout(timer);
  }, [s.moveFeedback]);
  function create() {
    open("createTicketBackdrop", {
      fields: { createBatchSelect: batch?.id || "" },
      criteria: [],
    });
  }
  async function saveTicket(edit) {
    if (!project) return;
    const prefix = edit ? "edit" : "create",
      title = f[prefix + "TitleInput"]?.trim(),
      description = f[prefix + "DescInput"]?.trim();
    if (!title || !description)
      return patch({ error: !title ? "Title" : "Desc" });
    const selectedStatus = f[prefix + "StatusSelect"] || "To Do";
    const data = {
      title,
      description,
      type: f[prefix + "TypeSelect"] || "Feature",
      status: selectedStatus,
      acceptanceCriteria: s.criteria,
    };
    if (edit) {
      if (!t) return;
      const ok = await editTicket(
        t,
        {
          ...data,
          status: selectedStatus,
          notes: f.editNotesInput,
          blocker: f.editBlockerInput,
        },
        "Edited ticket",
      );
      if (ok) patch({ editing: false });
      return;
    }
    try {
      const result = await runCommandFor(project.id, "ticket.create", {
        title,
        description,
        type: data.type,
        status: statusToDb[data.status] || data.status,
        acceptance_criteria: data.acceptanceCriteria,
        batch_id: f.createBatchSelect || null,
        activity: "Ticket created",
      });
      patch({
        filters: { search: "" },
        ...(s.activeView === "tickets" && s.selectedBatchId !== "all"
          ? { selectedBatchId: f.createBatchSelect || "unbatched" }
          : {}),
      });
      await fetchAndHydrate(undefined, true);
      complete("ticket");
      close();
      const number =
        result && typeof result === "object" && "number" in result
          ? result.number
          : null;
      notify(
        "Created ticket " + (number ? String(number).padStart(5, "0") : title),
      );
    } catch (error) {
      await handleError(error);
    }
  }
  function startEdit() {
    if (!t) return;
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
  const code = String(project?.nextBatchNum || 1).padStart(3, "0");
  async function saveBatch() {
    if (!project) return;
    const name = f.batchNameInput?.trim(),
      description = f.batchDescInput?.trim() || "";
    if (!name) return patch({ error: "batch" });
    try {
      if (s.batchId)
        await runCommandFor(project.id, "batch.update", {
          id: s.batchId,
          name,
          description,
        });
      else
        await runCommandFor(project.id, "batch.create", {
          name,
          description,
        });
      await fetchAndHydrate(undefined, true);
      close();
      notify("Batch saved");
    } catch (error) {
      await handleError(error);
    }
  }
  function remove(kind, id) {
    open("confirmModalBackdrop", { confirm: { kind, id } });
  }
  async function confirm() {
    if (!s.confirm || !project) return;
    const { kind, id } = s.confirm;
    try {
      if (kind === "ticket") {
        const item = s.tickets.find((x) => x.id === id);
        if (!item) return;
        await runCommandFor(project.id, "ticket.delete", { id: item.dbId });
        await fetchAndHydrate(undefined, true);
        set((prev) => ({
          ...prev,
          dialogs: [],
          confirm: null,
          activeTicketId: null,
          notice: "Deleted ticket",
        }));
      } else {
        await runCommandFor(project.id, "batch.delete", { id });
        await fetchAndHydrate(undefined, true);
        set((prev) => ({
          ...prev,
          ...(prev.selectedBatchId === id ? { selectedBatchId: "all" } : {}),
          dialogs: [],
          confirm: null,
          notice: "Deleted batch",
        }));
      }
    } catch (error) {
      await handleError(error);
    }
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
    notify(
      enabled ? "Agent profile saved for this session" : "Profile disabled",
    );
  }
  async function githubRequest(action, body = {}) {
    return apiRequest("/api/github/" + action, {
      method: "POST",
      token: await accessTokenOrThrow(),
      body,
    });
  }
  async function connectProject(repo, branch, folderInput, guide) {
    const folder = folderInput.endsWith("/") ? folderInput : folderInput + "/";
    try {
      const token = await accessTokenOrThrow();
      const created = await apiRequest("/api/projects", {
        method: "POST",
        token,
        body: { name: repo.split("/")[1], repo, branch, folder },
      });
      const createdId =
        created && typeof created === "object" && "id" in created
          ? created.id
          : undefined;
      await fetchAndHydrate(createdId, true);
      complete("repo");
      if (!guide) complete("folder");
      notify("Connected " + repo);
      return true;
    } catch (error) {
      await handleError(error);
      return false;
    }
  }
  async function connectRepo(repo, branch, folder, guide = false) {
    const p = s.projects.find(
      (x) => x.repo.toLowerCase() === repo.toLowerCase(),
    );
    if (!p) return connectProject(repo, branch, folder.trim(), guide);
    if (guide) folder = p.folder;
    const branchValue = String(branch || p.branch || "main");
    const folderValue = String(folder || p.folder || "tickets/");
    const projects = await updateProject(
      p.id,
      {
        repo,
        branch: branchValue,
        folder: folderValue.endsWith("/") ? folderValue : folderValue + "/",
      },
      { preferredProjectId: p.id },
    );
    if (projects) {
      complete("repo");
      notify("Repository connected");
      return true;
    }
    return false;
  }
  async function disconnectGithub() {
    if (!project) return;
    const projects = await updateProject(project.id, { repo: "" });
    if (projects) notify("GitHub disconnected");
  }
  async function saveSettings(values) {
    if (!project) return false;
    const folder = ticketFolder(values.defaultFolder);
    if (!folder) {
      notify(folderHint);
      return false;
    }
    const projects = await updateProject(project.id, {
      folder,
      defaultAgentId: values.defaultAgentId,
    });
    if (!projects) return false;
    complete("folder");
    notify("Settings saved");
    return true;
  }
  async function saveFolder(folderInput) {
    if (!project) return false;
    const folder = ticketFolder(folderInput);
    if (!folder) {
      notify(folderHint);
      return false;
    }
    const projects = await updateProject(project.id, { folder });
    if (projects) complete("folder");
    return Boolean(projects);
  }
  async function sync(revision) {
    if (!project || s.syncing) return;
    if (!project.repo) return open("githubModalBackdrop");
    patch({ syncing: true });
    try {
      const result = await githubRequest("sync", {
        projectId: project.id,
        revision,
      });
      if (result?.authorized === false) {
        patch({ dialogs: ["githubModalBackdrop"], syncPreview: null });
        return;
      }
      if (result?.done) {
        close();
        const refreshed = await fetchAndHydrate(project.id, true);
        if (refreshed?.find((p) => p.id === project.id)?.tickets.length)
          complete("ticket");
        notify("GitHub sync complete");
      } else {
        const preview =
          result?.revision || result?.error
            ? result
            : { error: "GitHub returned an incomplete preview. Retry." };
        patch({ dialogs: ["syncDialog"], syncPreview: preview });
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 401)
        await expireSession();
      else
        patch({
          dialogs: ["syncDialog"],
          syncPreview: { error: error.message },
        });
    } finally {
      patch({ syncing: false });
    }
  }
  const chatKey = s.activeProjectId + "/" + s.activeTicketId;
  const inFlight = useRef(false);
  async function send(scoped, text) {
    if (!text.trim() || inFlight.current) return;
    if (!project || (scoped && !t?.dbId))
      return notify("Open a saved project or ticket first.");
    const user = userRef.current;
    const key = scoped ? chatKey : project.id;
    inFlight.current = true;
    update((d) => {
      d.asking = true;
      const chat = (d.ticketChats[key] ??= []);
      chat.push(
        { role: "user", text },
        { role: "assistant", text: "Thinking…" },
      );
      if (chat.length > 40) chat.splice(0, chat.length - 40);
    });
    function render(answer) {
      if (userRef.current !== user) return;
      update((d) => {
        const last = d.ticketChats[key]?.at(-1);
        if (last) last.text = answer;
      });
    }
    try {
      const token = await accessTokenOrThrow();
      if (userRef.current === user)
        render(
          await ask(
            project.id,
            token,
            text,
            scoped ? t.dbId : undefined,
            render,
          ),
        );
    } catch {
      render("AI assistant unavailable. Try again later.");
    } finally {
      inFlight.current = false;
      patch({ asking: false });
    }
  }
  const prompt = t ? helpers.generateExecutionPrompt(t, s.executeMode) : "";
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
    if (!s.account.loggedIn)
      return open("authModalBackdrop", { signup: step === "account" });
    if (step === "account") return notify("Signed in as " + s.account.email);
    if (!project && ["folder", "ticket"].includes(step)) {
      notify("Select a repository to create your first project.");
      step = "repo";
    }
    patch({ step, aiFloatingOpen: false });
  }
  async function signIn(email, password) {
    const client = clientRef.current;
    if (!client) throw new Error("Authentication is not configured.");
    try {
      const data = await authSignIn(client, email, password);
      if (data.session) applySession(data.session);
      return { confirmed: true };
    } catch (error) {
      throw new Error(friendlyAuthError(error), { cause: error });
    }
  }
  async function signUp(email, password, firstName, lastName) {
    const client = clientRef.current;
    if (!client) throw new Error("Authentication is not configured.");
    try {
      const data = await authSignUp(client, email, password, {
        first_name: firstName,
        last_name: lastName,
        full_name: firstName + " " + lastName,
      });
      if (data.session) {
        applySession(data.session);
        return { confirmed: true };
      }
      return { confirmed: false, email };
    } catch (error) {
      throw new Error(friendlyAuthError(error), { cause: error });
    }
  }
  async function signInWithGoogle() {
    const client = clientRef.current;
    if (!client) throw new Error("Authentication is not configured.");
    try {
      await authSignInWithGoogle(client);
    } catch (error) {
      throw new Error(friendlyAuthError(error), { cause: error });
    }
  }
  async function requestPasswordReset(email) {
    const client = clientRef.current;
    if (!client) throw new Error("Authentication is not configured.");
    try {
      await authRequestPasswordReset(client, email);
    } catch (error) {
      throw new Error(friendlyAuthError(error), { cause: error });
    }
  }
  async function updatePassword(password) {
    const client = clientRef.current;
    if (!client) throw new Error("Authentication is not configured.");
    try {
      await authUpdatePassword(client, password);
      patch({ passwordRecovery: false });
      notify("Password updated");
    } catch (error) {
      throw new Error(friendlyAuthError(error), { cause: error });
    }
  }
  async function signOut() {
    try {
      await authSignOut(clientRef.current);
    } catch {
      // Clear local state even if the provider cannot be reached.
    }
    userRef.current = null;
    set(() => ({
      ...initialState(),
      activeView: "projects",
      loading: false,
      authReady: true,
      notice: "Signed out",
    }));
  }
  function retry() {
    window.location.reload();
  }
  async function assign(x, batchId) {
    patch({ menu: "" });
    if ((x.batchId || "") === batchId) return true;
    return editTicket(x, { batchId: batchId || null }, "Updated batch");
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

    ...helpers,
    g,
    t,
    agents,
    unbatched,
    scope,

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
    selectField,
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
    githubRequest,
    connectRepo,
    disconnectGithub,
    sync,
    send,
    chatKey,
    prompt,
    copy,
    mode,
    setup,
    signIn,
    signUp,
    signInWithGoogle,
    requestPasswordReset,
    updatePassword,
    signOut,
    assign,
    selected,
    saveSettings,
    saveFolder,
    refreshWorkspace,
    retry,
  };
}
