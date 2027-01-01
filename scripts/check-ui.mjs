/* global document, window */
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { PNG } from "pngjs";
import { preview } from "vite";
import { pathToFileURL } from "node:url";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
try {
  const url = server.resolvedUrls.local[0];
  async function page(address) {
    const p = await browser.newPage({
      reducedMotion: "reduce",
      viewport: { width: 1440, height: 900 },
    });
    p.setDefaultTimeout(3000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await p.goto(address);
    return p;
  }
  const original = await page(pathToFileURL("prototypes/v0.2.html").href);
  const app = await page(url);
  for (const width of [320, 375, 414, 768, 1024, 1440]) {
    for (const p of [original, app])
      await p.setViewportSize({ width, height: 900 });
    for (const selector of width === 1440
      ? [
          "",
          "#navBacklogBtn",
          "#navProjectsBtn",
          "#navDashboardBtn",
          ".ticket-card",
        ]
      : [""]) {
      const [a, b] = await Promise.all(
        [original, app].map(async (p) => {
          if (selector) await p.locator(selector).first().click();
          await p.mouse.move(0, 0);
          return PNG.sync.read(await p.screenshot({ animations: "disabled" }))
            .data;
        }),
      );
      assert.ok(
        await app.evaluate(
          () => document.body.scrollWidth <= window.innerWidth,
        ),
        "horizontal overflow at " + width,
      );
      let different = 0;
      for (let i = 0; i < a.length; i += 4)
        if (
          Math.abs(a[i] - b[i]) > 10 ||
          Math.abs(a[i + 1] - b[i + 1]) > 10 ||
          Math.abs(a[i + 2] - b[i + 2]) > 10
        )
          different++;
      console.log(width, selector || "Board", different, "pixels differ");
      assert.ok(different < width * 900 * 0.01);
    }
  }
  const p = await page(url);
  const click = (id) => p.click("#" + id);
  const fill = (id, text) => p.fill("#" + id, text);
  const esc = () => p.keyboard.press("Escape");
  const submit = (id) => p.locator("#" + id + " [type=submit]").click();
  await click("onboardingCardToggle");
  await click("newTicketBtn");
  await fill("createTitleInput", "Test work");
  await fill("createDescInput", "Verify the workflow");
  await fill("createAcInput", "Check the board");
  await click("addCreateAcBtn");
  await submit("createTicketForm");
  const card = p.locator(".ticket-card").filter({ hasText: "Test work" });
  await card.dragTo(
    p.locator('[data-status-col="In Progress"] .board-column-header'),
  );
  await card.click();
  assert.equal(await p.inputValue("#detailStatusSelect"), "In Progress");
  await p.locator("#detailAcList input").check();
  await click("detailEditBtn");
  await fill("editDescInput", "Updated description");
  await click("saveEditBtn");
  assert.equal(await p.innerText("#detailDescVal"), "Updated description");
  await click("detailMoreBtn");
  await click("toggleTicketAssistantBtn");
  await fill("ticketAssistantInput", "What is left?");
  await submit("ticketAssistantForm");
  await p.locator("#ticketAssistantMessages .chat-msg.user").waitFor();
  await click("closeTicketAssistantBtn");
  await p.selectOption("#detailStatusSelect", "Done");
  await click("verifyCommitCheck");
  await click("verifyCloseBtn");
  await click("reopenClosedBtn");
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
  const batch = p.locator(".batch-card").filter({ hasText: "Test batch" });
  await batch.locator("[data-toggle-batch]").click();
  await batch.locator(".backlog-ticket-row").waitFor();
  await batch.locator(".icon-delete-btn").click();
  await click("confirmActionBtn");
  await batch.waitFor({ state: "detached" });
  await click("navProjectsBtn");
  await click("connectNewProjectCardBtn");
  await fill("newProjRepoInput", "demo/test-project");
  await submit("connectProjectForm");
  await p
    .locator(".project-card")
    .filter({ hasText: "demo/test-project" })
    .getByText("Open Project")
    .click();
  await p.getByRole("heading", { name: "test-project" }).waitFor();
  await click("headerProfileBtn");
  await p.click(".auth-switch-link");
  await fill("authFirstName", "Demo");
  await fill("authLastName", "User");
  await fill("authSignupEmail", "demo@example.invalid");
  await fill("authSignupPassword", "sample-password");
  await fill("authConfirmPassword", "sample-password");
  await click("authSignupBtn");
  await click("authConfirmBtn");
  await click("openAgentsBtn");
  await p.click('[data-agent-action="codex"]');
  await click("agentTestConnBtn");
  await click("agentConnectSaveBtn");
  await esc();
  await click("openSettingsBtn");
  await p.selectOption("#settingsDefaultAgentSelect", "codex");
  await click("saveSettingsBtn");
  await click("aiLauncherBtn");
  await fill("assistantInput", "Any blockers?");
  await submit("assistantForm");
  await p.locator("#assistantMessages .user").waitFor();
  const guide = await page(url);
  await guide.click('[data-onboarding-step="github"]');
  await guide.locator("#onboardingPaneBody button").click();
  await guide.getByText("Save repository", { exact: true }).click();
  await guide.getByText("Save folder", { exact: true }).click();
  await guide.getByText("Skip for now", { exact: true }).click();
  await guide.click("#closeOnboardingPaneBtn");
  await guide.click("#batchSelectorBtn");
  await guide.click('[data-batch-option="batch_002"]');
  await guide.locator("#batchLockBanner").waitFor();
  await guide.locator(".ticket-card").first().click();
  await guide.selectOption("#detailStatusSelect", "In Progress");
  await guide.getByText("Complete the previous batch first.").waitFor();
  await guide.keyboard.press("Escape");
  await guide.click("#batchLockJumpBtn");
  await guide.click("#dashboardSearchToggleBtn");
  await guide.fill("#searchInput", "zero matching tickets");
  await guide.getByText("Clear search").click();
  await guide.locator(".ticket-card").first().waitFor();
  await guide.click("#navProjectsBtn");
  await guide.goBack();
  await guide.locator("#ticketsView").waitFor();
  assert.deepEqual(errors, []);
  console.log("React workflows passed");
} finally {
  await browser.close();
  await server.close();
}
