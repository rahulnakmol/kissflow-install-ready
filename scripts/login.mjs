// One Kissflow login (Rahul's Google account) saved for the recorder and the agent's browser.
// Usage:
//   npm run login                      opens real Chrome; sign in with Google; close the window when Kissflow loads
//   npm run login -- --cdp http://127.0.0.1:9222   use this if Google says the browser "may not be secure" (README)
//   npm run login -- --check           confirms the saved session still works
import { chromium } from "playwright";
import { join } from "node:path";
import { mkdirSync, existsSync } from "node:fs";
import { env, ROOT } from "./env.mjs";
const STATE = join(ROOT, "profiles", "kissflow-state.json");
const url = env.KF_DEV_URL || "https://development-kfdw-045.kissflow.com";
mkdirSync(join(ROOT, "profiles"), { recursive: true });
const arg = (n) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : null);

if (process.argv.includes("--check")) {
  if (!existsSync(STATE)) { console.log("NOT signed in: run npm run login"); process.exit(1); }
  const b = await chromium.launch();
  const ctx = await b.newContext({ storageState: STATE });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(6000);
  const out = /login|signin|sign-in|accounts\.google/i.test(page.url()) || (await page.locator('input[type="password"]').count()) > 0;
  console.log(out ? "NOT signed in: the session expired. Run npm run login again." : `signed in at ${new URL(page.url()).host}`);
  await b.close(); process.exit(out ? 1 : 0);
}

const cdp = arg("--cdp");
if (cdp) {
  // Rahul started Chrome himself with --remote-debugging-port and signed in normally.
  const b = await chromium.connectOverCDP(cdp);
  const ctx = b.contexts()[0];
  await ctx.storageState({ path: STATE });
  console.log(`Saved the Kissflow session from your Chrome to profiles/kissflow-state.json`);
  await b.close(); process.exit(0);
}

// Real Chrome (not Playwright's Chromium): Google is less likely to refuse the sign-in.
const ctx = await chromium.launchPersistentContext(join(ROOT, "profiles", "chrome"), { channel: "chrome", headless: false, viewport: null });
const page = ctx.pages()[0] ?? (await ctx.newPage());
await page.goto(url);
console.log("Sign in with Google in the window. When the Kissflow home page shows, come back here and press Enter.");
await new Promise((ok) => process.stdin.once("data", ok));
await ctx.storageState({ path: STATE });
await ctx.close();
console.log("Saved profiles/kissflow-state.json. Run npm run login -- --check to confirm.");
process.exit(0);
