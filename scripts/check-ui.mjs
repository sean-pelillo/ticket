/* global document, window, structuredClone */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { PNG } from "pngjs";
import { preview } from "vite";
import { pathToFileURL } from "node:url";
import {
  createMockBackend,
  makeSession,
  storageKey,
} from "./lib/mock-backend.mjs";

const fixture = JSON.parse(
  await readFile("tests/fixtures/v0.2-workspace.json", "utf8"),
);
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
try {
  const url = server.resolvedUrls.local[0];
  async function page(
    address,
    { signedIn = true, backend = createMockBackend(fixture) } = {},
  ) {
    const p = await browser.newPage({
      reducedMotion: "reduce",
      viewport: { width: 1440, height: 900 },
    });
    p.setDefaultTimeout(4000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    if (address.startsWith("http")) {
      await p.route("**/*", backend.routeHandler);
      if (signedIn)
        await p.addInitScript(
          ({ key, session }) => {
            if (!window.localStorage.getItem(key))
              window.localStorage.setItem(key, JSON.stringify(session));
          },
          { key: storageKey, session: makeSession() },
        );
    }
    await p.goto(address);
    return { p, backend };
  }
  const original = await page(pathToFileURL("prototypes/v0.2.html").href);
  const appResult = await page(url);
  const app = appResult.p;
  await app.locator(".ticket-card").first().waitFor();
  for (const width of [320, 375, 414, 768]) {
    for (const p of [original.p, app])
      await p.setViewportSize({ width, height: 900 });
    const [a, b] = await Promise.all(
      [original.p, app].map(async (p) => {
        await p.mouse.move(0, 0);
        return PNG.sync.read(
          await p.screenshot({
            animations: "disabled",
            style: ".onboarding-card {visibility:hidden!important}",
          }),
        ).data;
      }),
    );
    assert.ok(
      await app.evaluate(() => document.body.scrollWidth <= window.innerWidth),
      "horizontal overflow at " + width,
    );
    let different = 0;
    // The new header has its own layout checks. Compare the unchanged board below it.
    assert.ok(
      await app
        .locator(".connection-guide")
        .evaluate(
          (el) =>
            el.getBoundingClientRect().right <=
            document.querySelector("#openAgentsBtn").getBoundingClientRect()
              .left,
        ),
    );
    for (let i = width * 56 * 4; i < a.length; i += 4)
      if (
        Math.abs(a[i] - b[i]) > 10 ||
        Math.abs(a[i + 1] - b[i + 1]) > 10 ||
        Math.abs(a[i + 2] - b[i + 2]) > 10
      )
        different++;
    console.log(width, "Board", different, "pixels differ");
    assert.ok(different < width * 900 * 0.01);
  }
  for (const width of [1024, 1280, 1440, 1728, 1920]) {
    await app.setViewportSize({ width, height: width === 1024 ? 768 : 900 });
    for (const selector of [
      "#navDashboardBtn",
      ".ticket-card",
      "#navBacklogBtn",
      "#navProjectsBtn",
      "#connectNewProjectCardBtn",
    ]) {
      await app.locator(selector).first().click();
      const dialog =
        selector === ".ticket-card" || selector === "#connectNewProjectCardBtn";
      if (selector === "#connectNewProjectCardBtn")
        await app
          .locator("#newProjBranchInputMenu [role=menuitemradio]")
          .first()
          .waitFor({ state: "attached" });
      if (selector === "#navDashboardBtn") {
        await app.click("#aiLauncherBtn");
        await app.locator("#aiFloatingCard.open").waitFor();
        const board = await app.locator("#ticketGrid").boundingBox();
        const assistant = await app.locator("#aiFloatingCard").boundingBox();
        assert.ok(
          board && assistant && board.x + board.width <= assistant.x,
          "assistant covers board at " + width,
        );
        await app.click("#collapseFloatingAiBtn");
        await app
          .locator("#aiFloatingCard.open")
          .waitFor({ state: "detached" });
      }
      const issues = await app.evaluate(() => {
        const bad = [];
        for (const el of document.querySelectorAll(
          ".app-header,.dashboard-main,.modal-body,.board-column,.project-card,.batch-card,.onboarding-card,.ticket-card,.modal-footer,.gh-flow,button,input,select,textarea,h1,h2,code",
        )) {
          if (!el.getClientRects().length) continue;
          if (window.getComputedStyle(el).fontFamily !== "Helvetica")
            bad.push(el.className + " font");
          if (
            el.scrollWidth > el.clientWidth + 2 &&
            !el.matches("button,input,textarea,select")
          )
            bad.push(el.className + " overflow");
        }
        const cols = [...document.querySelectorAll(".board-column")].filter(
          (c) => c.getClientRects().length,
        );
        if (
          cols.length &&
          new Set(cols.map((c) => c.getBoundingClientRect().top)).size > 1
        )
          bad.push("board wrapped");
        if (document.body.scrollWidth > window.innerWidth)
          bad.push("page overflow");
        return bad;
      });
      assert.deepEqual(
        issues,
        [],
        width + " " + selector + " " + issues.join(", "),
      );
      if (dialog) await app.keyboard.press("Escape");
    }
  }
  const { p, backend } = await page(url);
  await p.locator(".ticket-card").first().waitFor();
  const click = (id) => p.click("#" + id);
  const fill = (id, text) => p.fill("#" + id, text);
  const esc = () => p.keyboard.press("Escape");
  const submit = (id) => p.locator("#" + id + " [type=submit]").click();
  const choose = async (page, id, value) => {
    await page.click("#" + id);
    await page.locator(`#${id}Menu [data-value="${value}"]`).click();
  };
  await click("onboardingCardToggle");
  await click("newTicketBtn");
  assert.equal(
    await p.locator("#createBatchSelect").getAttribute("data-value"),
    "batch_001",
  );
  await choose(p, "createBatchSelect", "");
  await choose(p, "createBatchSelect", "batch_001");
  await click("createTypeSelect");
  await p.getByRole("menuitemradio", { name: "Bug" }).click();
  await p.getByRole("button", { name: "Type legend" }).click();
  assert.equal(await p.locator("dialog[open] tbody tr").count(), 5);
  await esc();
  await fill("createTitleInput", "Test work");
  await fill("createDescInput", "Verify the workflow");
  await fill("createAcInput", "Check the board");
  await click("addCreateAcBtn");
  await submit("createTicketForm");
  const card = p.locator(".ticket-card").filter({ hasText: "Test work" });
  // Hold the save to verify the drop doesn't wait for a network round trip.
  let releaseMove;
  const held = new Promise((resolve) => {
    releaseMove = resolve;
  });
  await p.route(
    "**/commands",
    async (route) => {
      await held;
      await route.fallback();
    },
    { times: 1 },
  );
  await card.dragTo(
    p.locator('[data-status-col="In Progress"] .board-column-header'),
  );
  await p
    .locator('[data-status-col="In Progress"] .ticket-card')
    .filter({ hasText: "Test work" })
    .waitFor();
  await card.locator(".drop-spinner").waitFor();
  releaseMove();
  await card.locator(".drop-check-circle svg").waitFor();
  await card.click();
  await p.waitForFunction(
    () =>
      document
        .querySelector("#detailStatusSelect")
        ?.getAttribute("data-value") === "In Progress",
  );
  await p.locator("#detailAcList input").click();
  await p.waitForFunction(
    () => document.querySelector("#detailAcList input")?.checked === true,
  );
  assert.equal(await p.locator("#detailTypeVal").innerText(), "Bug");
  assert.equal(
    await p
      .locator("#detailBatchSelect")
      .evaluate((el) => window.getComputedStyle(el).backgroundPosition),
    "calc(100% - 12px) 50%",
  );
  await click("detailEditBtn");
  await p.getByRole("button", { name: "Type legend" }).click();
  await p.getByRole("button", { name: "Close legend" }).click();
  await click("editTypeSelect");
  await p.waitForFunction(
    () => document.activeElement?.getAttribute("role") === "menuitemradio",
  );
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Enter");
  await fill("editDescInput", "Updated description");
  await click("saveEditBtn");
  await p.locator("#detailViewBody").waitFor();
  await p.waitForFunction(
    () =>
      document.querySelector("#detailDescVal")?.textContent ===
      "Updated description",
  );
  await p.reload();
  await p.locator(".ticket-card").first().waitFor();
  await card.click();
  await p.waitForFunction(
    () =>
      document.querySelector("#detailDescVal")?.textContent ===
      "Updated description",
  );
  assert.equal(
    await p.locator("#detailStatusSelect").getAttribute("data-value"),
    "In Progress",
  );
  assert.equal(await p.locator("#detailTypeVal").innerText(), "Improvement");
  await p.locator("#detailActivityList").getByText("Edited ticket").waitFor();
  await p.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  const handoff = await p.inputValue("#executePromptTextarea");
  assert.match(handoff, /Updated description/);
  assert.match(handoff, /ticket_id/);
  await fill("executePromptTextarea", handoff + "\nReview first.");
  await click("modeContinueBtn");
  assert.match(await p.inputValue("#executePromptTextarea"), /Edited ticket/);
  await click("modeStartBtn");
  await click("copyPromptBtn");
  await p
    .locator("#toastContainer")
    .getByText(/Prompt copied/)
    .waitFor();
  assert.equal(
    await p.evaluate(() => window.navigator.clipboard.readText()),
    handoff + "\nReview first.",
  );
  await click("detailMoreBtn");
  await click("toggleTicketAssistantBtn");
  await fill("ticketAssistantInput", "What is left?");
  await submit("ticketAssistantForm");
  await p
    .locator("#ticketAssistantMessages")
    .getByText("Review blockers.")
    .waitFor();
  await p.locator("#ticketAssistantMessages .chat-msg.user").waitFor();
  await click("closeTicketAssistantBtn");
  await choose(p, "detailStatusSelect", "Done");
  await p.locator("#detailVerifySection").waitFor();
  await click("verifyCommitCheck");
  await click("verifyCloseBtn");
  await p.locator("#detailClosedSummary").waitFor();
  await click("reopenClosedBtn");
  await p.waitForFunction(
    () =>
      document
        .querySelector("#detailStatusSelect")
        ?.getAttribute("data-value") === "To Do",
  );
  await click("detailDeleteBtn");
  await click("confirmActionBtn");
  await card.waitFor({ state: "detached" });
  await click("navBacklogBtn");
  await click("newBatchBtn");
  await fill("batchNameInput", "Test batch");
  await submit("batchForm");
  await p.locator("#unbatchedList .backlog-batch-trigger").first().click();
  await p
    .locator(".backlog-batch-option")
    .filter({ hasText: "Test batch" })
    .click();
  await p
    .locator(".batch-card")
    .filter({ hasText: "Test batch" })
    .locator(".drop-check-circle svg")
    .waitFor();
  await p.reload();
  const batch = p.locator(".batch-card").filter({ hasText: "Test batch" });
  await batch.locator("[data-toggle-batch]").click();
  await batch.locator(".backlog-ticket-row").waitFor();
  await batch.locator(".icon-delete-btn").click();
  await click("confirmActionBtn");
  await batch.waitFor({ state: "detached" });
  await click("navProjectsBtn");
  await click("connectNewProjectCardBtn");
  await choose(p, "newProjRepoInput", "demo/test-project");
  await choose(p, "newProjBranchInput", "feature/test");
  await submit("connectProjectForm");
  await p
    .locator(".project-card")
    .filter({ hasText: "demo/test-project" })
    .getByText("Open Project")
    .click();
  await p.getByRole("heading", { name: "test-project" }).waitFor();
  assert.equal(
    await p.locator(".connection-guide").getAttribute("href"),
    "/connection-guide.html",
  );
  await click("openAgentsBtn");
  assert.equal(
    await p.locator(".guide-link").getAttribute("href"),
    "/connection-guide.html",
  );
  const guidePage = await browser.newPage();
  await guidePage.goto(new URL("/connection-guide.html", url).href);
  await guidePage
    .getByRole("heading", { name: "Agent connection guide" })
    .waitFor();
  await guidePage
    .context()
    .grantPermissions(["clipboard-read", "clipboard-write"]);
  const hostedUrl = "https://ticket-mcp.sean-962.workers.dev/mcp";
  assert.equal(
    await guidePage.locator("#copilot pre code").first().textContent(),
    hostedUrl,
  );
  assert.match(
    await guidePage.locator("#copilot pre code").nth(1).textContent(),
    /ticketconfig-hosted MCP server/,
  );
  for (const [id, key] of [
    ["cursor", "mcpServers"],
    ["copilot", "servers"],
  ]) {
    const snippet = await guidePage
      .locator(`#${id} pre code`)
      .last()
      .textContent();
    const server = JSON.parse(snippet)[key]["ticketconfig-hosted"];
    assert.equal(server.url, hostedUrl);
    if (id === "copilot") assert.equal(server.type, "http");
  }
  assert.equal(
    await guidePage.locator("#gemini pre code").textContent(),
    `gemini mcp add --scope user --transport http ticketconfig-hosted ${hostedUrl}`,
  );
  await guidePage.locator("#codex summary").click();
  await guidePage.locator("#codex button").first().click();
  await guidePage.getByText("✓ Copied", { exact: true }).waitFor();
  assert.equal(
    await guidePage.evaluate(() => window.navigator.clipboard.readText()),
    "codex mcp add ticketconfig-hosted --url https://ticket-mcp.sean-962.workers.dev/mcp",
  );
  for (const width of [320, 375, 414, 768, 1024, 1440]) {
    await guidePage.setViewportSize({ width, height: 800 });
    assert.ok(
      await guidePage.evaluate(
        () => document.body.scrollWidth <= window.innerWidth,
      ),
    );
  }
  await guidePage
    .getByRole("link", { name: "Read the ticketConfig user guide" })
    .click();
  await guidePage
    .getByRole("heading", { name: "ticketConfig user guide" })
    .waitFor();
  await guidePage.setViewportSize({ width: 320, height: 800 });
  await guidePage.getByText("Where are my tickets?").click();
  assert.ok(
    await guidePage.evaluate(
      () => document.body.scrollWidth <= window.innerWidth,
    ),
  );
  await guidePage.close();
  await p.click('[data-agent-action="codex"]');
  await p.locator(".agent-command button").first().click();
  await p.getByText("✓ Copied", { exact: true }).waitFor();
  assert.equal(
    await p.evaluate(() => window.navigator.clipboard.readText()),
    "codex mcp add ticketconfig-hosted --url https://ticket-mcp.sean-962.workers.dev/mcp",
  );
  await p.getByText("No connection recorded", { exact: true }).waitFor();
  backend.state.connections = [
    { agent_id: "codex", last_seen: new Date().toISOString() },
  ];
  await click("agentTestConnBtn");
  await p.getByText(/Last MCP connection/).waitFor();
  await click("agentDoneBtn");
  await p
    .locator('[data-onboarding-step="agent"].done')
    .waitFor({ state: "attached" });
  await click("openSettingsBtn");
  assert.equal(
    await p.getAttribute("#userGuideLink", "href"),
    "/user-guide.html",
  );
  await click("manageGrants");
  await p.getByText("Revoke access", { exact: true }).click();
  await p.getByText("Confirm revocation", { exact: true }).click();
  await p.getByText(/Access revoked/).waitFor();
  await click("manageGrants");
  await p.getByText(/No hosted authorizations/).waitFor();
  await fill("settingsFolderInput", "../invalid");
  await click("saveSettingsBtn");
  await p
    .locator("#folderFeedback")
    .getByText(/relative folder/)
    .waitFor();
  await fill("settingsFolderInput", "custom/tickets/");
  await choose(p, "settingsDefaultAgentSelect", "codex");
  await click("saveSettingsBtn");
  await p.locator("#settingsModalBackdrop").waitFor({ state: "detached" });
  await click("aiLauncherBtn");
  await fill("assistantInput", "Any blockers?");
  await submit("assistantForm");
  await p.locator("#assistantMessages").getByText("Review blockers.").waitFor();
  await p.locator("#assistantMessages .user").waitFor();
  await p.reload();
  await p.getByRole("heading", { name: "test-project" }).waitFor();
  await click("navProjectsBtn");
  await p
    .locator(".project-card")
    .filter({ hasText: "demo/test-project" })
    .getByText("Open Project")
    .click();
  await p.getByRole("heading", { name: "test-project" }).waitFor();
  await click("openSettingsBtn");
  assert.equal(await p.inputValue("#settingsFolderInput"), "custom/tickets/");
  assert.equal(
    await p.locator("#settingsDefaultAgentSelect").getAttribute("data-value"),
    "codex",
  );
  await esc();
  await click("navProjectsBtn");
  await p
    .locator(".project-card")
    .filter({ hasText: "sean-pelillo/ticket" })
    .getByText("Open Project")
    .click();
  await p
    .locator("#dashboardProjectTitle")
    .filter({ hasText: /^ticket$/ })
    .waitFor();
  // A backend/MCP write becomes visible after the UI refreshes.
  backend.state.tickets.push({
    id: randomUUID(),
    project_id: "proj_ticket",
    batch_id: "batch_001",
    number: 41,
    title: "MCP created ticket",
    description: "Created outside the browser",
    acceptance_criteria: [],
    status: "todo",
    type: "Feature",
    notes: "",
    blocker: null,
    priority: "Medium",
    execution: null,
    test_result: "Not run",
    position: 41,
    created_at: "2027-01-01T12:30:00.000Z",
    updated_at: "2027-01-01T12:30:00.000Z",
  });
  await click("syncBtn");
  await p.getByRole("button", { name: "Apply sync" }).click();
  await p.getByText("MCP created ticket").waitFor();

  const guideResult = await page(url);
  const guide = guideResult.p;
  await guide.locator(".ticket-card").first().waitFor();
  await guide.click('[data-onboarding-step="github"]');

  await guide.getByText("Save repository", { exact: true }).click();
  await guide.fill('#onboardingPane input[name="folder"]', ".github/workflows");
  await guide.getByText("Save folder", { exact: true }).click();
  await guide
    .locator("#setupFolderFeedback")
    .getByText(/relative folder/)
    .waitFor();
  await guide.fill('#onboardingPane input[name="folder"]', "tickets");
  await guide.getByText("Save folder", { exact: true }).click();
  await guide.getByText("Skip for now", { exact: true }).click();
  await guide
    .locator('[data-onboarding-step="agent"]:not(.done)')
    .waitFor({ state: "attached" });
  await guide.reload();
  await guide
    .locator("#onboardingPaneTitle")
    .getByText("Create or import your first ticket")
    .waitFor();
  await guide.click("#closeOnboardingPaneBtn");
  await guide.getByRole("button", { name: "Dismiss setup guide" }).click();
  await guide.reload();
  await guide.locator(".ticket-card").first().waitFor();
  await guide.locator("#onboardingCard.hidden").waitFor({ state: "attached" });
  await guide.click("#openSettingsBtn");
  await guide.click("#reopenOnboardingBtn");
  await guide.locator("#onboardingStepsList").waitFor();
  await guide.click("#batchSelectorBtn");
  await guide.click('[data-batch-option="batch_002"]');

  await guide.locator(".ticket-card").first().click();
  await choose(guide, "detailStatusSelect", "In Progress");
  await guide.keyboard.press("Escape");
  await guide
    .locator('[data-status-col="In Progress"] .ticket-card')
    .first()
    .waitFor();
  await guide.click("#dashboardSearchToggleBtn");
  await guide.fill("#searchInput", "zero matching tickets");
  await guide.getByText("Clear search").click();
  await guide.locator(".ticket-card").first().waitFor();
  await guide.click("#newTicketBtn");
  await choose(guide, "createBatchSelect", "");
  await guide.fill("#createTitleInput", "Independent ticket");
  await guide.fill("#createDescInput", "No batch");
  await guide.click("#createTicketForm [type=submit]");
  await guide
    .locator(".ticket-card")
    .filter({ hasText: "Independent ticket" })
    .click();
  assert.equal(
    await guide.locator("#detailBatchSelect").getAttribute("data-value"),
    "",
  );
  await guide.keyboard.press("Escape");
  await guide.click("#navProjectsBtn");
  await guide.goBack();
  await guide.locator("#ticketsView").waitFor();

  const emptyFixture = structuredClone(fixture);
  emptyFixture.projects = [];
  emptyFixture.batches = [];
  emptyFixture.tickets = [];
  emptyFixture.activity_records = [];
  const newUserResult = await page(url, {
    backend: createMockBackend(emptyFixture),
  });
  const newUser = newUserResult.p;
  await newUser.locator("#projectsView").waitFor();
  await newUser
    .locator("#projectsCountLabel")
    .getByText("0 projects")
    .waitFor();
  assert.ok(
    await newUser
      .locator("#navProjectsBtn")
      .evaluate((el) => el.classList.contains("active")),
    "new users land on Projects",
  );
  await newUser.locator("#onboardingCard").waitFor();
  assert.equal(
    await newUser
      .locator("#onboardingStepsList [data-onboarding-step]")
      .count(),
    6,
    "the onboarding guide shows six steps",
  );
  await newUser.locator('[data-onboarding-step="account"].done').waitFor();
  await newUser.click('[data-onboarding-step="agent"]');
  await newUser.getByText("Skip for now", { exact: true }).click();
  await newUser.locator("#onboardingPane #connectProjectForm").waitFor();

  const authResult = await page(url, { signedIn: false });
  const auth = authResult.p;
  await auth.locator("#authLoginEmail").waitFor();
  await auth
    .locator(".auth-eyebrow")
    .getByText("Please enter your details")
    .waitFor();
  await auth.locator(".auth-title").getByText("Welcome back").waitFor();
  await auth.locator("#authTabSignin").getByText("Sign in").waitFor();
  await auth.locator("#authTabSignup").getByText("Create account").waitFor();
  await auth
    .locator("#authGoogleBtn")
    .getByText("Sign in with Google")
    .waitFor();
  await auth.locator("#authGoogleBtn .auth-google-icon").waitFor();
  assert.equal(
    await auth.locator("#authLoginPassword").getAttribute("type"),
    "password",
  );
  await auth.click("#authLoginPasswordToggle");
  assert.equal(
    await auth.locator("#authLoginPassword").getAttribute("type"),
    "text",
  );
  await auth.click("#authLoginPasswordToggle");
  assert.equal(
    await auth.locator("#authLoginPassword").getAttribute("type"),
    "password",
  );
  await auth.click(".auth-close-btn");
  await auth.locator("#authModalBackdrop").waitFor({ state: "detached" });
  await auth.locator("#projectsView").waitFor();
  await auth.locator("#onboardingCard").waitFor();
  assert.equal(
    await auth.locator("#onboardingStepsList [data-onboarding-step]").count(),
    6,
  );
  await auth.click("#headerProfileBtn");
  await auth.locator("#authLoginEmail").waitFor();
  await auth.fill("#authLoginEmail", "demo@example.invalid");
  await auth.fill("#authLoginPassword", "wrong-password");
  await auth.click("#authLoginSubmitBtn");
  await auth
    .locator("#authError")
    .getByText("Email or password is incorrect.")
    .waitFor();
  const expected = errors.indexOf(
    "Failed to load resource: the server responded with a status of 400 (Bad Request)",
  );
  if (expected >= 0) errors.splice(expected, 1);
  await auth.click("#authForgotPasswordBtn");
  await auth.locator("#authForgotEmail").waitFor();
  await auth.fill("#authForgotEmail", "demo@example.invalid");
  await auth.click("#authForgotSubmitBtn");
  await auth
    .locator("#authResetSentMessage")
    .getByText("demo@example.invalid")
    .waitFor();
  await auth.click("#authForgotBackBtn");
  await auth.locator("#authLoginEmail").waitFor();
  await auth.click(".auth-switch-link");
  await auth
    .locator(".auth-eyebrow")
    .getByText("Create your account")
    .waitFor();
  await auth.locator(".auth-title").getByText("Welcome").waitFor();
  await auth
    .locator("#authGoogleBtn")
    .getByText("Sign up with Google")
    .waitFor();
  await auth.fill("#authFirstName", "New");
  await auth.fill("#authLastName", "User");
  await auth.fill("#authSignupEmail", "new@example.invalid");
  await auth.fill("#authSignupPassword", "sample-password");
  await auth.fill("#authConfirmPassword", "sample-password");
  await auth.click("#authSignupBtn");
  await auth
    .locator("#authConfirmMessage")
    .getByText("new@example.invalid")
    .waitFor();
  await auth.click("#authConfirmBtn");
  await auth.fill("#authLoginEmail", "new@example.invalid");
  await auth.fill("#authLoginPassword", "sample-password");
  await auth.click("#authLoginSubmitBtn");
  await auth.locator("#dashboardProjectTitle").waitFor();
  assert.ok(
    !(await auth.evaluate(() => JSON.stringify(window.localStorage))).includes(
      "sample-password",
    ),
    "passwords stay out of browser storage",
  );
  authResult.backend.expire();
  await auth.click("#syncBtn");
  await auth.locator("#authNotice").getByText("Session expired").waitFor();
  const unauthorized = errors.indexOf(
    "Failed to load resource: the server responded with a status of 401 (Unauthorized)",
  );
  if (unauthorized >= 0) errors.splice(unauthorized, 1);
  await auth.locator("#authLoginEmail").waitFor();
  authResult.backend.expire(false);
  await auth.fill("#authLoginEmail", "new@example.invalid");
  await auth.fill("#authLoginPassword", "sample-password");
  await auth.click("#authLoginSubmitBtn");
  await auth.locator("#dashboardProjectTitle").waitFor();
  await auth.click("#headerProfileBtn");
  await auth.click("#authLogoutBtn");
  await auth.locator("#authLoginEmail").waitFor();
  assert.deepEqual(errors, []);
  console.log("React workflows passed");
} finally {
  await browser.close();
  await server.close();
}
