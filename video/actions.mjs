// On-camera steps for each scene. F10.1: replace every TODO with real Kissflow clicks.
// prepare(): reach the starting screen. It is trimmed out of the final video.
// run(): the steps the viewer sees. Move slowly and deliberately; pause on the thing being described.
// Prefer getByRole / getByText / getByLabel over CSS selectors. Keep run() under about 40 seconds.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../scripts/env.mjs";
export const facts = JSON.parse(readFileSync(join(ROOT, "facts.json"), "utf8"));
const pause = (page, s = 1.2) => page.waitForTimeout(s * 1000);
const todo = (what) => { throw new Error(`TODO F10.1: ${what}`); };
const P = "Readiness_Exception_A00-";
const go = async (page, url, label) => {
  if (!url) todo(`set ${label} in kissflow/urls.env (copy it from the address bar once the page exists)`);
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
};

async function pick(page, id, optionText, typed) {
  const input = page.locator("#" + id);
  await input.click();
  if (typed) {
    await input.fill(typed);
    await page.waitForTimeout(700);
  } else {
    await page.waitForTimeout(300);
  }
  await page.locator(".ant-select-dropdown:visible .ant-select-item-option").filter({ hasText: optionText }).first().click();
  await pause(page, 0.25);
}

async function fillWhat(page, text) {
  const editor = page.locator("#field-What_happened .ql-editor");
  await editor.click();
  await editor.fill(text);
}

async function loadRemote(page, fieldId, seen) {
  const box = page.locator("#field-" + fieldId);
  await box.getByText(/load data/i).click();
  await page.getByText(seen).first().waitFor({ timeout: 20000 });
}

async function submitItem(page) {
  const btn = page.getByRole("button", { name: "Submit", exact: true });
  await btn.first().click();
  // Only a dialog confirmation. A page-level OK after submit was starting a second copy of the same item.
  const modalBtn = page.locator(".ant-modal-content:visible, .ant-popconfirm:visible").getByRole("button", { name: /^(Yes|OK|Confirm)$/ });
  if (await modalBtn.first().waitFor({ state: "visible", timeout: 2000 }).then(() => true).catch(() => false)) await modalBtn.first().click();
  await btn.first().waitFor({ state: "hidden", timeout: 20000 }).catch(() => {});
}

const STEP_ROLE = {
  "Inspect delivery": "Warehouse Lead",
  "Quality decision": "Quality Engineer",
  "Choose supply option": "Deployment Planner",
  "Check and close": "Deployment Planner",
  "Confirm site and crew": "Field Supervisor",
};

async function viewAs(page, env, role) {
  await go(page, env.KF_EXCEPTION_NEW_URL, "KF_EXCEPTION_NEW_URL");
  const trigger = page.locator(".ant-dropdown-trigger").filter({ hasText: "Viewing as" });
  await trigger.waitFor({ timeout: 20000 });
  if ((await trigger.innerText()).includes(role)) return;
  await trigger.click();
  const menu = page.locator(".ant-dropdown").last();
  await menu.waitFor();
  await menu.getByText(role, { exact: true }).click();
  const switched = page.locator(".ant-dropdown-trigger").filter({ hasText: role });
  if (!(await switched.waitFor({ timeout: 12000 }).then(() => true).catch(() => false))) {
    await page.locator(".ant-dropdown-trigger").filter({ hasText: "Viewing as" }).click();
    await page.locator(".ant-dropdown").last().getByText(role, { exact: true }).click();
    await switched.waitFor({ timeout: 12000 });
  }
}

async function openTask(page, env, step) {
  await viewAs(page, env, STEP_ROLE[step]);
  await go(page, env.KF_TASKS_URL, "KF_TASKS_URL");
  await page.getByText(/No items found|Assigned to me/).first().waitFor({ timeout: 20000 });
  const hit = page.getByText(step, { exact: true }).first();
  await hit.waitFor({ timeout: 25000 });
  await hit.click();
  await page.locator("#runtime-Readiness_Exception_A00").waitFor({ timeout: 20000 });
}

export const actions = {
  card: {
    prepare: async (page, { cardUrl }) => { await page.goto(cardUrl); await pause(page, 0.5); },
    run: async () => {},
  },
  openControlRoom: {
    prepare: async (page, { env }) => { await viewAs(page, env, "Deployment Planner"); await go(page, env.KF_CONTROL_ROOM_URL, "KF_CONTROL_ROOM_URL"); },
    run: async (page) => {
      await page.getByText("Ready").first().waitFor({ timeout: 20000 });
      await pause(page, 0.6);
      const row = page.locator("tr.ant-table-row", { hasText: "IJ-1042" });
      await row.first().waitFor({ timeout: 15000 });
      await row.first().scrollIntoViewIfNeeded();
      await row.first().hover({ timeout: 3000 }).catch(() => {});
      await pause(page, 2);
    },
  },
  reportReceivingIssue: {
    prepare: async (page, { env }) => go(page, env.KF_EXCEPTION_NEW_URL, "KF_EXCEPTION_NEW_URL"),
    run: async (page) => {
      await page.locator("#" + P + "Untitled_Field").waitFor({ timeout: 20000 });
      await pick(page, P + "Untitled_Field", "IJ-1042", "1042");
      await pick(page, P + "Exception_type", "Receiving");
      await page.locator("#" + P + "Qty_affected").fill("180");
      await fillWhat(page, "180 units arrived with old firmware.");
      await page.locator("#" + P + "Batch").fill(facts.batch.id);
      await loadRemote(page, "Batch_check", "Part accepted");
      await pause(page, 0.3);
      await submitItem(page);
    },
  },
  acceptGoodUnits: {
    prepare: async (page, { env }) => openTask(page, env, "Quality decision"),
    run: async (page) => {
      await pick(page, P + "Quality_decision", "Accept good units only");
      await pause(page, 0.6);
      await submitItem(page);
    },
  },
  raiseShortageAndCheckStock: {
    prepare: async (page, { env }) => go(page, env.KF_EXCEPTION_NEW_URL, "KF_EXCEPTION_NEW_URL"),
    // Section C is hidden on Start. Submit, then the costs are on Choose supply option.
    run: async (page, { env }) => {
      await page.locator("#" + P + "Untitled_Field").waitFor({ timeout: 20000 });
      await pick(page, P + "Untitled_Field", "IJ-1042", "1042");
      await pick(page, P + "Exception_type", "Shortage");
      await page.locator("#" + P + "Qty_affected").fill("180");
      await fillWhat(page, "180 units short for the install.");
      await submitItem(page);
      await openTask(page, env, "Choose supply option");
      await loadRemote(page, "Stock_check", "540");
      await pause(page, 1);
    },
  },
  chooseTransfer: {
    prepare: async (page, { env }) => {
      await openTask(page, env, "Choose supply option");
      const stock = page.locator("#field-Stock_check");
      await stock.waitFor({ timeout: 20000 });
      if (await stock.getByText(/load data/i).count()) await loadRemote(page, "Stock_check", "540");
      else await page.getByText("540").first().waitFor({ timeout: 20000 });
    },
    run: async (page, { env }) => {
      await page.getByText("$540").first().hover({ timeout: 3000 }).catch(() => {});
      await pause(page, 0.3);
      await pick(page, P + "Chosen_option", "Transfer");
      await pick(page, P + "Source_plant", "OMA1");
      const cost = page.locator("#" + P + "Cost_USD");
      await cost.click();
      await cost.fill("540");
      await cost.press("Tab");
      if ((await cost.inputValue()) !== "540") throw new Error("Cost USD did not keep 540");
      await submitItem(page);
      await go(page, env.KF_TASKS_URL, "KF_TASKS_URL");
      await page.getByText(/No items found|Choose supply option|Check and close/).first().waitFor({ timeout: 20000 });
      if (await page.getByText("Choose supply option", { exact: true }).count()) {
        await page.reload({ waitUntil: "domcontentloaded" });
        await page.getByText(/No items found|Choose supply option|Check and close/).first().waitFor({ timeout: 20000 });
      }
      if (await page.getByText("Choose supply option", { exact: true }).count()) throw new Error("Choose supply option is still open");
    },
  },
  showSapDocumentBeforeClose: {
    prepare: async (page, { env }) => {
      await openTask(page, env, "Check and close");
      for (let n = 0; n < 8; n++) {
        const text = await page.locator("#runtime-Readiness_Exception_A00").innerText();
        if (/49\d+/.test(text)) return;
        await page.waitForTimeout(4000);
        await page.reload({ waitUntil: "domcontentloaded" });
        await page.locator("#runtime-Readiness_Exception_A00").waitFor({ timeout: 20000 });
      }
      throw new Error("SAP document starting with 49 did not appear");
    },
    run: async (page) => {
      const doc = page.getByText(/49\d+/).first();
      await doc.hover({ timeout: 3000 }).catch(() => {});
      await pause(page, 8);
      await submitItem(page);
    },
  },
  showMockJournal: {
    prepare: async (page, { env }) => go(page, env.MOCK_SAP_URL.replace(/\/+$/, "") + "/", "MOCK_SAP_URL"),
    run: async (page) => { await pause(page, 2); await page.getByText(/^49/).first().hover({ timeout: 3000 }).catch(() => {}); await pause(page, 2); },
  },
  confirmSite: {
    prepare: async (page, { env }) => {
      await viewAs(page, env, "Deployment Planner");
      await go(page, env.KF_EXCEPTION_NEW_URL, "KF_EXCEPTION_NEW_URL");
      await page.locator("#" + P + "Untitled_Field").waitFor({ timeout: 20000 });
      await pick(page, P + "Untitled_Field", "IJ-1042", "1042");
      await pick(page, P + "Exception_type", "Site");
      await page.locator("#field-Customer_confirmed").getByText("Yes", { exact: true }).first().waitFor({ timeout: 15000 });
    },
    run: async (page) => {
      for (const field of ["Customer_confirmed", "Permit_in_hand", "Crew_qualified"]) {
        const yes = page.locator("#field-" + field).getByText("Yes", { exact: true });
        await yes.scrollIntoViewIfNeeded();
        await yes.click();
        await pause(page, 0.4);
      }
      await page.locator("#field-Crew_qualified").scrollIntoViewIfNeeded();
      await pause(page, 1.6);
    },
  },
  approveRelease: {
    prepare: async (page, { env }) => {
      await viewAs(page, env, "Admin");
      await go(page, env.KF_ADMIN_URL, "KF_ADMIN_URL");
      await page.getByText("IJ-1042", { exact: true }).first().click();
      const status = page.locator("#field-Job_status").filter({ has: page.locator("#Install_Job_A00-Job_status") });
      await status.first().waitFor({ timeout: 20000 });
      const shown = (await status.first().innerText()).replace(/\s+/g, " ");
      if (!shown.includes("Released")) {
        await pick(page, "Install_Job_A00-Job_status", "Released");
        await page.getByRole("button", { name: "Save" }).first().click();
        await status.getByText("Released").waitFor({ timeout: 15000 });
      }
    },
    run: async (page) => {
      const status = page.locator("#field-Job_status").filter({ has: page.locator("#Install_Job_A00-Job_status") });
      await status.first().evaluate((el) => el.scrollIntoView({ block: "center" }));
      await status.first().getByText("Released").waitFor({ timeout: 10000 });
      await pause(page, 2);
    },
  },
  openControlRoomReady: {
    prepare: async (page, { env }) => { await viewAs(page, env, "Deployment Planner"); await go(page, env.KF_CONTROL_ROOM_URL, "KF_CONTROL_ROOM_URL"); },
    run: async (page) => {
      await page.getByText("Ready").first().waitFor({ timeout: 20000 });
      await pause(page, 1);
      const row = page.locator("tr.ant-table-row", { hasText: "IJ-1042" });
      if (await row.count()) await row.first().hover({ timeout: 3000 }).catch(() => {});
      await pause(page, 0.8);
    },
  },
  // Off-camera steps: run in the named role's profile before a scene is recorded.
  inspectDelivery: {
    prepare: async (page, { env }) => go(page, env.KF_TASKS_URL, "KF_TASKS_URL"),
    run: async (page, { env }) => {
      await viewAs(page, env, "Warehouse Lead");
      for (let n = 0; n < 3; n++) {
        await go(page, env.KF_TASKS_URL, "KF_TASKS_URL");
        await page.getByText(/Inspect delivery|No items found/).first().waitFor({ timeout: 20000 });
        const hit = page.getByText("Inspect delivery", { exact: true });
        if (!(await hit.count())) break;
        await hit.first().click();
        await page.locator("#runtime-Readiness_Exception_A00").waitFor({ timeout: 20000 });
        await submitItem(page);
      }
    },
  },
  checkAndCloseReceiving: {
    prepare: async (page, { env }) => go(page, env.KF_TASKS_URL, "KF_TASKS_URL"),
    run: async (page, { env }) => {
      await viewAs(page, env, "Quality Engineer");
      for (let n = 0; n < 4; n++) {
        await go(page, env.KF_TASKS_URL, "KF_TASKS_URL");
        await page.getByText(/Quality decision|No items found/).first().waitFor({ timeout: 20000 });
        const hit = page.getByText("Quality decision", { exact: true });
        if (!(await hit.count())) break;
        await hit.first().click();
        await page.locator("#runtime-Readiness_Exception_A00").waitFor({ timeout: 20000 });
        const shown = (await page.locator("#field-Quality_decision").innerText()).replace(/\s+/g, " ");
        if (!shown.includes("Accept")) await pick(page, P + "Quality_decision", "Accept good units only");
        await submitItem(page);
      }
      await viewAs(page, env, "Deployment Planner");
      for (let n = 0; n < 4; n++) {
        await go(page, env.KF_TASKS_URL, "KF_TASKS_URL");
        await page.getByText(/Check and close|No items found/).first().waitFor({ timeout: 20000 });
        const hits = page.getByText("Check and close", { exact: true });
        if ((await hits.count()) <= n) break;
        await hits.nth(n).click();
        await page.locator("#runtime-Readiness_Exception_A00").waitFor({ timeout: 20000 });
        const kind = (await page.locator("#field-Exception_type").innerText()).replace(/\s+/g, " ");
        if (kind.includes("Receiving")) { await submitItem(page); return; }
      }
      throw new Error("no Receiving item is waiting on Check and close");
    },
  },
  checkAndCloseSite: {
    prepare: async (page, { env }) => go(page, env.KF_TASKS_URL, "KF_TASKS_URL"),
    run: async (page, { env }) => {
      await viewAs(page, env, "Field Supervisor");
      await go(page, env.KF_TASKS_URL, "KF_TASKS_URL");
      await page.getByText(/Confirm site and crew|No items found/).first().waitFor({ timeout: 20000 });
      if (await page.getByText("Confirm site and crew", { exact: true }).count()) {
        await page.getByText("Confirm site and crew", { exact: true }).first().click();
        await page.locator("#runtime-Readiness_Exception_A00").waitFor({ timeout: 20000 });
        await submitItem(page);
      }
      await viewAs(page, env, "Deployment Planner");
      for (let n = 0; n < 4; n++) {
        await go(page, env.KF_TASKS_URL, "KF_TASKS_URL");
        await page.getByText(/Check and close|No items found/).first().waitFor({ timeout: 20000 });
        const hits = page.getByText("Check and close", { exact: true });
        if ((await hits.count()) <= n) break;
        await hits.nth(n).click();
        await page.locator("#runtime-Readiness_Exception_A00").waitFor({ timeout: 20000 });
        const kind = (await page.locator("#field-Exception_type").innerText()).replace(/\s+/g, " ");
        if (kind.includes("Site")) { await submitItem(page); return; }
      }
      throw new Error("no Site item is waiting on Check and close");
    },
  },
  startRelease: {
    prepare: async () => {},
    run: async () => {},
  },
  confirmCrewBriefed: {
    prepare: async () => {},
    run: async () => {},
  },
  openControlRoomAfter: {
    prepare: async (page, { env }) => { await viewAs(page, env, "Deployment Planner"); await go(page, env.KF_CONTROL_ROOM_URL, "KF_CONTROL_ROOM_URL"); },
    run: async (page) => {
      await page.getByText("Ready").first().waitFor({ timeout: 20000 });
      await pause(page, 1.5);
    },
  },
};
