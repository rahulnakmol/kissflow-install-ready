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
const go = async (page, url, label) => {
  if (!url) todo(`set ${label} in kissflow/urls.env (copy it from the address bar once the page exists)`);
  await page.goto(url, { waitUntil: "networkidle" });
};

export const actions = {
  card: {
    prepare: async (page, { cardUrl }) => { await page.goto(cardUrl); await pause(page, 0.5); },
    run: async () => {},
  },
  openControlRoom: {
    prepare: async (page, { env }) => go(page, env.KF_CONTROL_ROOM_URL, "KF_CONTROL_ROOM_URL"),
    run: async (page) => {
      // Show the four cards, then hover the IJ-1042 row in the jobs table.
      await pause(page, 3);
      todo("hover the IJ-1042 row, for example page.getByRole('row', { name: /IJ-1042/ }).hover()");
    },
  },
  reportReceivingIssue: {
    prepare: async (page, { env }) => go(page, env.KF_EXCEPTION_NEW_URL, "KF_EXCEPTION_NEW_URL"),
    run: async () => todo("pick Job IJ-1042, type Receiving, qty 180, batch GM-B7731, wait for 'Part accepted', submit"),
  },
  acceptGoodUnits: {
    prepare: async (page, { env }) => go(page, env.KF_TASKS_URL, "KF_TASKS_URL"),
    run: async () => todo("open the Quality decision task for IJ-1042, choose 'Accept good units only', submit"),
  },
  raiseShortageAndCheckStock: {
    prepare: async (page, { env }) => go(page, env.KF_EXCEPTION_NEW_URL, "KF_EXCEPTION_NEW_URL"),
    // Do not submit here: the next scene opens its own window.
    run: async () => todo("pick IJ-1042, type Shortage, qty 180, wait for Stock check and Options compared, pause on the three costs"),
  },
  chooseTransfer: {
    // Every scene opens a fresh window, so rebuild the form off camera before recording starts.
    prepare: async (page, { env }) => { await go(page, env.KF_EXCEPTION_NEW_URL, "KF_EXCEPTION_NEW_URL"); todo("refill IJ-1042, Shortage, qty 180 and wait for the stock check (same steps as raiseShortageAndCheckStock)"); },
    run: async () => todo("pause on Suggested option, choose Transfer, Source plant OMA1, Cost 540, submit; leave 'Why not the suggestion' empty"),
  },
  showSapDocumentBeforeClose: {
    prepare: async (page, { env }) => go(page, env.KF_TASKS_URL, "KF_TASKS_URL"),
    run: async () => todo("open the Check and close task, pause on SAP document (starts with 49), then submit"),
  },
  showMockJournal: {
    prepare: async (page, { env }) => go(page, env.MOCK_SAP_URL.replace(/\/+$/, "") + "/", "MOCK_SAP_URL"),
    run: async (page) => { await pause(page, 2); await page.getByText(/^49/).first().hover({ timeout: 3000 }).catch(() => {}); await pause(page, 2); },
  },
  confirmSite: {
    prepare: async (page, { env }) => go(page, env.KF_EXCEPTION_NEW_URL, "KF_EXCEPTION_NEW_URL"),
    run: async () => todo("pick IJ-1042, type Site, set the three Yes fields, submit, then complete the site step"),
  },
  approveRelease: {
    prepare: async (page, { env }) => go(page, env.KF_TASKS_URL, "KF_TASKS_URL"),
    run: async () => todo("open Approve release for IJ-1042 ($86,000), approve; or, if F8 was skipped, show Job status Released"),
  },
  openControlRoomReady: {
    prepare: async (page, { env }) => go(page, env.KF_CONTROL_ROOM_URL, "KF_CONTROL_ROOM_URL"),
    run: async (page) => { await pause(page, 2); todo("pause on the Ready card (3) and the IJ-1042 row showing Ready"); },
  },
  // Off-camera steps: run in the named role's profile before a scene is recorded.
  inspectDelivery: {
    prepare: async (page, { env }) => go(page, env.KF_TASKS_URL, "KF_TASKS_URL"),
    run: async () => todo("as warehouse: complete Inspect delivery for IJ-1042"),
  },
  checkAndCloseReceiving: {
    prepare: async (page, { env }) => go(page, env.KF_TASKS_URL, "KF_TASKS_URL"),
    run: async () => todo("as planner: complete Check and close on the Receiving exception for IJ-1042"),
  },
  checkAndCloseSite: {
    prepare: async (page, { env }) => go(page, env.KF_TASKS_URL, "KF_TASKS_URL"),
    run: async () => todo("as planner: complete Check and close on the Site exception for IJ-1042"),
  },
  startRelease: {
    prepare: async (page, { env }) => go(page, env.KF_RELEASE_NEW_URL, "KF_RELEASE_NEW_URL"),
    run: async () => todo("as planner: start Crew Release for IJ-1042 and submit (skip if F8 was skipped)"),
  },
  confirmCrewBriefed: {
    prepare: async (page, { env }) => go(page, env.KF_TASKS_URL, "KF_TASKS_URL"),
    run: async () => todo("as planner: complete Confirm crew briefed for IJ-1042 (skip if F8 was skipped)"),
  },
  openControlRoomAfter: {
    prepare: async (page, { env }) => go(page, env.KF_CONTROL_ROOM_URL, "KF_CONTROL_ROOM_URL"),
    run: async (page) => { await pause(page, 3); todo("pause on the Ready card (2), then the IJ-1042 row showing Released"); },
  },
};
