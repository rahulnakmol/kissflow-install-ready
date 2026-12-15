// On-camera steps for each scene. F10.1: replace every TODO with real Kissflow clicks.
// prepare(): reach the starting screen. It is trimmed out of the final video.
// run(): the steps the viewer sees. Move slowly and deliberately; pause on the thing being described.
// Prefer getByRole / getByText / getByLabel over CSS selectors. Keep run() under about 40 seconds.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../scripts/env.mjs";
export const facts = JSON.parse(readFileSync(join(ROOT, "facts.json"), "utf8"));
const pause = (page, s = 1.2) => page.waitForTimeout(s * 1000);
const lookHold = (page, look) => page.waitForTimeout(Math.max(0, Number(look) || 0) * 1000);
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
  const menu = page.locator(".ant-dropdown:visible").last();
  await menu.waitFor();
  await menu.getByText(role, { exact: true }).click();
  await page.waitForTimeout(400);
  const switched = page.locator(".ant-dropdown-trigger").filter({ hasText: role });
  if (!(await switched.waitFor({ timeout: 12000 }).then(() => true).catch(() => false))) {
    await page.locator(".ant-dropdown-trigger").filter({ hasText: "Viewing as" }).click();
    await page.locator(".ant-dropdown").last().getByText(role, { exact: true }).click();
    await switched.waitFor({ timeout: 12000 });
  }
}

async function openNewException(page) {
  const field = page.locator("#" + P + "Untitled_Field");
  if (await field.count()) return;
  await page.getByRole("button", { name: "Report a problem" }).click();
  await field.waitFor({ timeout: 20000 });
}

async function openTask(page, env, step) {
  await viewAs(page, env, STEP_ROLE[step]);
  let last = "the task list did not open the form";
  for (let n = 0; n < 4; n++) {
    await go(page, env.KF_TASKS_URL, "KF_TASKS_URL");
    await page.getByText(/No items found|Assigned to me/).first().waitFor({ timeout: 20000 });
    const title = page.getByText("Readiness Exception from Rahul");
    if (!(await title.count())) {
      last = `no item is waiting for ${step}`;
      await page.waitForTimeout(3000);
      continue;
    }
    await title.first().click();
    const form = page.locator("#runtime-Readiness_Exception_A00");
    if (await form.waitFor({ timeout: 15000 }).then(() => true).catch(() => false)) {
      const text = (await form.innerText()).replace(/\s+/g, " ");
      if (text.includes(step) || text.includes("SAP document") || text.includes("Exception type")) return;
      last = `opened an item that is not ${step}`;
    }
  }
  throw new Error(last);
}

export const actions = {
  card: {
    prepare: async (page, { cardUrl }) => { await page.goto(cardUrl); await pause(page, 0.5); },
    run: async () => {},
  },
  openControlRoom: {
    prepare: async (page, { env }) => {
      await viewAs(page, env, "Deployment Planner");
      await go(page, env.KF_CONTROL_ROOM_URL, "KF_CONTROL_ROOM_URL");
      await page.getByText("198,000").first().waitFor({ timeout: 25000 });
      await page.locator("tr.ant-table-row", { hasText: "IJ-1042" }).first().waitFor({ timeout: 20000 });
    },
    run: async (page) => {
      const row = page.locator("tr.ant-table-row", { hasText: "IJ-1042" }).first();
      const cells = row.locator("td");
      const last = cells.nth(await cells.count() - 1);
      await last.scrollIntoViewIfNeeded();
      await row.hover({ timeout: 3000 }).catch(() => {});
      await pause(page, 1.5);
    },
  },
  reportReceivingIssue: {
    prepare: async (page, { env }) => {
      await viewAs(page, env, "Warehouse Lead");
      await go(page, env.KF_EXCEPTION_NEW_URL, "KF_EXCEPTION_NEW_URL");
      await openNewException(page);
      await pick(page, P + "Untitled_Field", "IJ-1042", "1042");
      await pick(page, P + "Exception_type", "Receiving");
      await page.locator("#" + P + "Qty_affected").fill("180");
      await fillWhat(page, "180 units arrived with old firmware.");
      await page.locator("#" + P + "Batch").fill(facts.batch.id);
      await loadRemote(page, "Batch_check", "Part accepted");
      await page.getByText("140 good").first().scrollIntoViewIfNeeded();
    },
    run: async (page, { look }) => {
      await page.getByText("140 good").first().hover({ timeout: 3000 }).catch(() => {});
      await lookHold(page, look);
      await submitItem(page);
    },
  },
  acceptGoodUnits: {
    prepare: async (page, { env }) => openTask(page, env, "Quality decision"),
    run: async (page, { look }) => {
      await pick(page, P + "Quality_decision", "Accept good units only");
      await page.getByText("Accept good units only").first().scrollIntoViewIfNeeded();
      await lookHold(page, look);
      await submitItem(page);
    },
  },
  raiseShortageAndCheckStock: {
    prepare: async (page, { env }) => {
      await viewAs(page, env, "Deployment Planner");
      await go(page, env.KF_EXCEPTION_NEW_URL, "KF_EXCEPTION_NEW_URL");
      await openNewException(page);
      await pick(page, P + "Untitled_Field", "IJ-1042", "1042");
      await pick(page, P + "Exception_type", "Shortage");
      await page.locator("#" + P + "Qty_affected").fill("180");
      await fillWhat(page, "180 units short for the install.");
      await submitItem(page);
      await openTask(page, env, "Choose supply option");
      await loadRemote(page, "Stock_check", "540");
      await page.getByText("$6,200").first().scrollIntoViewIfNeeded();
    },
    run: async (page, { look }) => {
      await page.getByText("$540").first().hover({ timeout: 3000 }).catch(() => {});
      await lookHold(page, look);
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
    run: async (page, { look }) => {
      await pick(page, P + "Chosen_option", "Transfer");
      await pick(page, P + "Source_plant", "OMA1");
      const cost = page.locator("#" + P + "Cost_USD");
      await cost.click();
      await cost.fill("540");
      await cost.press("Tab");
      if ((await cost.inputValue()) !== "540") throw new Error("Cost USD did not keep 540");
      await page.getByText("Transfer", { exact: true }).first().scrollIntoViewIfNeeded().catch(() => {});
      await lookHold(page, look);
      await submitItem(page);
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
    run: async (page, { look }) => {
      const doc = page.getByText(/49\d+/).first();
      await doc.scrollIntoViewIfNeeded();
      await doc.hover({ timeout: 3000 }).catch(() => {});
      await lookHold(page, look);
      await submitItem(page);
    },
  },
  showMockJournal: {
    prepare: async (page, { env }) => {
      await go(page, env.MOCK_SAP_URL.replace(/\/+$/, "") + "/", "MOCK_SAP_URL");
      await page.getByText(/^49/).first().waitFor({ timeout: 20000 });
    },
    run: async (page) => {
      const doc = page.getByText(/^49/).first();
      await doc.scrollIntoViewIfNeeded();
      await doc.hover({ timeout: 3000 }).catch(() => {});
      await pause(page, 1);
    },
  },
  confirmSite: {
    prepare: async (page, { env }) => {
      await viewAs(page, env, "Deployment Planner");
      await go(page, env.KF_EXCEPTION_NEW_URL, "KF_EXCEPTION_NEW_URL");
      await openNewException(page);
      await pick(page, P + "Untitled_Field", "IJ-1042", "1042");
      await pick(page, P + "Exception_type", "Site");
      await fillWhat(page, "Confirm the site before the crew rolls.");
      await submitItem(page);
      await openTask(page, env, "Confirm site and crew");
      await page.locator("#field-Customer_confirmed").getByText("Yes", { exact: true }).first().waitFor({ timeout: 20000 });
    },
    run: async (page, { look }) => {
      for (const field of ["Customer_confirmed", "Permit_in_hand", "Crew_qualified"]) {
        const yes = page.locator("#field-" + field).getByText("Yes", { exact: true });
        await yes.scrollIntoViewIfNeeded();
        await yes.click();
        await pause(page, 0.4);
      }
      await page.locator("#field-Crew_qualified").scrollIntoViewIfNeeded();
      await pause(page, 1.2);
      await submitItem(page);
      await lookHold(page, Math.max(0, (Number(look) || 0) - 4));
    },
  },
  approveRelease: {
    prepare: async (page, { env }) => {
      await viewAs(page, env, "Admin");
      await go(page, env.KF_ADMIN_URL, "KF_ADMIN_URL");
      await page.getByText("IJ-1042", { exact: true }).first().click();
      await page.locator("#Install_Job_A00-Gate_1_Receiving_label").waitFor({ timeout: 20000 });
      await page.evaluate(() => {
        const dialog = document.querySelector("[role='dialog']");
        const nodes = [...dialog.querySelectorAll("div")].filter((e) => e.scrollHeight > e.clientHeight + 30 && e.innerText.includes("Job ID"));
        nodes.sort((a, b) => a.clientHeight - b.clientHeight);
        if (nodes[0]) nodes[0].scrollTop = 700;
      });
      const read = async (id) => ((await page.locator("#" + id).locator("xpath=following::div[contains(@class,'ant-select')][1]").innerText()) || "").replace(/\s+/g, " ");
      const g1 = await read("Install_Job_A00-Gate_1_Receiving_label");
      const g2 = await read("Install_Job_A00-Gate_2_Parts_label");
      const g3 = await read("Install_Job_A00-Gate_3_Site_label");
      const status = await read("Install_Job_A00-Job_status_label");
      if (![g1, g2, g3].every((g) => g.includes("Closed")) || !status.includes("Planned")) {
        throw new Error(`release refused: gates ${g1} / ${g2} / ${g3}, status ${status}`);
      }
    },
    run: async (page, { look }) => {
      await page.locator("#Install_Job_A00-Gate_3_Site_label").scrollIntoViewIfNeeded();
      await pause(page, 1.5);
      await pick(page, "Install_Job_A00-Job_status", "Released");
      await page.getByRole("button", { name: "Save" }).first().click();
      await page.locator("#field-Job_status").getByText("Released", { exact: true }).first().waitFor({ timeout: 15000 });
      await lookHold(page, Math.max(0, (Number(look) || 0) - 4));
    },
  },
  openControlRoomReady: {
    prepare: async (page, { env }) => {
      await viewAs(page, env, "Deployment Planner");
      for (let n = 0; n < 6; n++) {
        await go(page, env.KF_CONTROL_ROOM_URL, "KF_CONTROL_ROOM_URL");
        await page.getByText("198,000").first().waitFor({ timeout: 25000 }).catch(() => {});
        const text = (await page.locator("body").innerText()).replace(/\s+/g, " ");
        const row = page.locator("tr.ant-table-row", { hasText: "IJ-1042" });
        const rowText = (await row.count()) ? (await row.first().innerText()).replace(/\s+/g, " ") : "";
        const closed = (rowText.match(/Closed/g) || []).length;
        if (/Ready\s+3/.test(text) && closed >= 3) return;
        await page.waitForTimeout(5000);
      }
      throw new Error("control room did not show Ready 3 and three Closed gates on IJ-1042");
    },
    run: async (page) => {
      const row = page.locator("tr.ant-table-row", { hasText: "IJ-1042" }).first();
      const cells = row.locator("td");
      await cells.nth(await cells.count() - 1).scrollIntoViewIfNeeded();
      await row.hover({ timeout: 3000 }).catch(() => {});
      await pause(page, 1.5);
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
      return;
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
    prepare: async (page, { env }) => {
      await viewAs(page, env, "Deployment Planner");
      for (let n = 0; n < 6; n++) {
        await go(page, env.KF_CONTROL_ROOM_URL, "KF_CONTROL_ROOM_URL");
        await page.getByText("All three gates closed").first().waitFor({ timeout: 25000 });
        const text = (await page.locator("body").innerText()).replace(/\s+/g, " ");
        const listed = await page.locator("tr.ant-table-row", { hasText: "IJ-1042" }).count();
        if (/Ready\s+2/.test(text) && listed === 0) return;
        await page.waitForTimeout(4000);
      }
      throw new Error("control room did not return to Ready 2 without IJ-1042");
    },
    run: async (page) => {
      await page.getByText("Ready").first().hover({ timeout: 3000 }).catch(() => {});
      await pause(page, 1.5);
    },
  },
};
