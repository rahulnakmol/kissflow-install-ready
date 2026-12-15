// Records one clip per scene with Playwright, each in the role's signed-in profile.
// Usage: npm run record -- [--dry] [--only <sceneId>]
// Each scene may list offCamera steps (another role's task, for example). They run first, unrecorded.
// Narration audio must exist first (npm run tts -- client and -- interviewer); each clip holds for the longer of the two.
import { chromium } from "playwright";
import { mkdirSync, renameSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { env, ROOT } from "../scripts/env.mjs";
import { VIDEO, VARIANTS, loadScenes, duration } from "./lib.mjs";
import { actions, facts } from "./actions.mjs";

const dry = process.argv.includes("--dry");
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] : null;
const { scenes, viewport, record } = loadScenes();
const recordSize = record ?? { width: 1920, height: 1080 };
const headless = process.env.RECORD_HEADLESS === "1";
const browser = await chromium.launch({ headless });
let failures = 0;

// One Kissflow login plays every role. scene.role only names the hat in the narration.
const STATE = join(ROOT, "profiles", "kissflow-state.json");
async function openContext(role, opts) {
  if (role === "public") return browser.newContext(opts);
  if (!existsSync(STATE)) throw new Error("no saved Kissflow session; run npm run login");
  return browser.newContext({ ...opts, storageState: STATE });
}

async function runOffCamera(step, scene) {
  const a = actions[step.action];
  if (!a) throw new Error(`no off-camera action ${step.action} in actions.mjs`);
  const ctx = await openContext(step.role, { viewport });
  const page = ctx.pages()[0] ?? (await ctx.newPage());
  try { await a.prepare(page, { env, facts, scene }); await a.run(page, { env, facts, scene }); }
  finally { await ctx.close(); }
  console.log(`  off camera: ${step.action} as ${step.role}`);
}

async function recordOne(scene, variant) {
  const outDir = join(VIDEO, "raw", variant ?? "shared");
  mkdirSync(outDir, { recursive: true });
  const holds = VARIANTS.filter((v) => !variant || v === variant).map((v) => duration(join(VIDEO, "audio", v, `${scene.id}.mp3`)));
  if (!dry && holds.some((h) => h == null)) throw new Error(`no audio for ${scene.id}; run npm run tts first`);
  const hold = dry ? 0 : Math.max(...holds) + 1.0;
  const look = dry ? 0 : Math.max(...holds) + 4;
  const role = scene.role;
  for (const step of scene.offCamera ?? []) await runOffCamera(step, scene);
  const recordVideo = dry ? undefined : { dir: join(outDir, "tmp"), size: recordSize };
  const ctx = await openContext(scene.card ? "public" : role, { viewport, recordVideo });
  const page = ctx.pages()[0] ?? (await ctx.newPage());
  const t0 = Date.now();
  const action = actions[scene.card ? "card" : scene.action];
  if (!action) throw new Error(`no action ${scene.action} in actions.mjs`);
  const card = scene.card ? scene.cardText[variant] : null;
  const cardUrl = card ? pathToFileURL(join(VIDEO, "cards", "card.html")).href + "#" + encodeURIComponent(JSON.stringify(card)) : null;
  const ctxArgs = { env, facts, scene, cardUrl };
  await action.prepare(page, ctxArgs);
  const trim = (Date.now() - t0) / 1000;
  await action.run(page, { ...ctxArgs, look });
  const shown = (Date.now() - t0) / 1000 - trim;
  if (shown < hold) await page.waitForTimeout((hold - shown) * 1000);
  const video = page.video();
  await ctx.close();
  if (dry) return console.log(`dry ok  ${scene.id}${variant ? ` (${variant})` : ""}  on-camera ${shown.toFixed(1)}s`);
  const target = join(outDir, `${scene.id}.webm`);
  renameSync(await video.path(), target);
  writeFileSync(join(outDir, `${scene.id}.json`), JSON.stringify({ trim, shown, hold, role }, null, 2));
  console.log(`recorded ${scene.id}${variant ? ` (${variant})` : ""}  on-camera ${shown.toFixed(1)}s, hold ${hold.toFixed(1)}s`);
  if (shown > hold + 3) console.log(`  note: actions run ${(shown - hold).toFixed(1)}s longer than the narration; tighten run() or add words`);
}

for (const scene of scenes) {
  if (only && scene.id !== only) continue;
  const variants = scene.card ? VARIANTS : [null];
  for (const v of variants) {
    try { await recordOne(scene, v); }
    catch (e) { failures++; console.error(`FAIL ${scene.id}${v ? ` (${v})` : ""}: ${e.message}`); }
  }
}
await browser.close();
console.log(failures ? `FAIL ${failures} scene(s)` : "PASS all scenes");
process.exit(failures ? 1 : 0);
