// Preflight: checks every tool, key and service the build and the demo need, before any Kissflow work.
// Usage: npm run preflight          MUST failures exit 1; SHOULD items are needed later and are reported as WARN.
// Writes evidence/F0.4-preflight.md. Never prints a secret value.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, writeFileSync, statfsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { env, ROOT } from "./env.mjs";

const rows = [];
const add = (level, name, ok, detail, fix = "") => rows.push({ level, name, ok, detail, fix });
const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: "utf8", cwd: ROOT, timeout: 120000, ...opts });
const has = (cmd) => run("sh", ["-c", `command -v ${cmd}`]).status === 0;
const get = async (url, opts = {}) => { try { const r = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(15000), ...opts }); return r.status; } catch { return 0; } };

// --- MUST: the build cannot start without these
const major = Number(process.versions.node.split(".")[0]);
add("MUST", "Node.js 20 or later", major >= 20, `v${process.versions.node}`, "Install Node 20+ (brew install node)");
add("MUST", "git repository", run("git", ["rev-parse", "--is-inside-work-tree"]).status === 0, "", "Run npm run setup");
let pwOk = false, pwDetail = "";
try { const { chromium } = await import("playwright"); pwOk = existsSync(chromium.executablePath()); pwDetail = pwOk ? "Chromium installed" : "Chromium missing"; } catch { pwDetail = "playwright not installed"; }
add("MUST", "Playwright and Chromium", pwOk, pwDetail, "Run npm run setup");
const t = run("node", ["--test"], { cwd: join(ROOT, "mock-sap") });
const pass = (t.stdout.match(/^# pass (\d+)/m) || [])[1], fail = (t.stdout.match(/^# fail (\d+)/m) || [])[1];
add("MUST", "Mock SAP unit tests", t.status === 0 && fail === "0", `${pass ?? 0} passing, ${fail ?? "?"} failing`, "Read the test output in mock-sap/");
const tracked = run("git", ["ls-files", ".env", "profiles", "kissflow/mock.local.env"]).stdout.trim();
add("MUST", "No secrets tracked by git", tracked === "", tracked ? `tracked: ${tracked}` : "none", "git rm --cached the listed files");
add("MUST", ".cursorignore keeps .env from the agent", existsSync(join(ROOT, ".cursorignore")) && readFileSync(join(ROOT, ".cursorignore"), "utf8").includes(".env"), "", "Restore .cursorignore from the handoff zip");
add("MUST", "MOCK_SAP_URL and key set", Boolean(env.MOCK_SAP_URL && env.MOCK_SAP_KEY), env.MOCK_SAP_URL || "missing", "Run npm run mock:up");
if (env.MOCK_SAP_URL && env.MOCK_SAP_KEY) {
  const c = run("node", ["scripts/check-mock.mjs"]);
  add("MUST", "Mock SAP reachable over HTTPS with the demo date logic", c.status === 0, (c.stdout.trim().split("\n").pop() || c.stderr.trim()).slice(0, 120), "Run npm run mock:up and read its output");
}
for (const [name, url] of [["Kissflow developer sandbox reachable", env.KF_DEV_URL || "https://development-kfdw-045.kissflow.com"], ["Kissflow production reachable", env.KF_PROD_URL || "https://kfdw-045.kissflow.com"]]) {
  const s = await get(url);
  add("MUST", name, s > 0 && s < 500, `HTTP ${s || "no answer"} from ${new URL(url).host}`, "Check the network or VPN; open the URL in a browser");
}
const today = new Date(); const install = new Date("2026-12-17T00:00:00");
add("MUST", "System date leaves time before the 17 December install date", (install - today) / 86400000 >= 1, today.toDateString(), "The demo story needs today to be at least a day before 17 December; change installDate in seed data and facts.json");

// --- SHOULD: needed later (video, hosting, recorder). Fix now so they do not block Monday afternoon
const ff = has("ffmpeg") && has("ffprobe");
add("SHOULD", "ffmpeg and ffprobe (video assembly)", ff, ff ? execFileSync("ffmpeg", ["-version"]).toString().split("\n")[0].slice(0, 40) : "missing", "brew install ffmpeg");
const chrome = existsSync("/Applications/Google Chrome.app") || has("google-chrome") || has("google-chrome-stable");
add("SHOULD", "Google Chrome (npm run login for the recorder)", chrome, chrome ? "found" : "missing", "Install Google Chrome");
add("SHOULD", "Saved Kissflow session for the recorder", existsSync(join(ROOT, "profiles", "kissflow-state.json")), "", "Run npm run login (task F10.0)");
if (env.XAI_API_KEY) {
  const s = await get("https://api.x.ai/v1/tts/voices", { headers: { Authorization: `Bearer ${env.XAI_API_KEY}` } });
  add("SHOULD", "xAI key works for text to speech", s === 200, `HTTP ${s || "no answer"}`, [400, 401, 403].includes(s) ? "The key is wrong or lacks TTS access: create a new one in the xAI console" : "Check the network");
} else add("SHOULD", "xAI key works for text to speech", false, "XAI_API_KEY not set in .env", "Paste the key into .env yourself (task F9.1)");
const gh = has("gh") && run("gh", ["auth", "status"]).status === 0;
add("SHOULD", "GitHub CLI signed in (hosting the mock)", gh, has("gh") ? (gh ? "signed in" : "not signed in") : "not installed", has("gh") ? "gh auth login" : "brew install gh, then gh auth login");
const hostedUrl = /^https:\/\/(?!.*trycloudflare)/.test(env.MOCK_SAP_URL || "");
add("SHOULD", "cloudflared (tunnel fallback)", has("cloudflared") || hostedUrl, has("cloudflared") ? "installed" : hostedUrl ? "not needed: hosted mock in use" : "missing", "brew install cloudflared");
add("SHOULD", "grok CLI (optional CLI loop)", has("grok"), has("grok") ? "installed" : "not installed", "curl -fsSL https://x.ai/cli/unified/install.sh | bash");
try { const s = statfsSync(ROOT); const gb = (s.bavail * s.bsize) / 1e9; add("SHOULD", "Free disk space for video (5 GB)", gb >= 5, `${gb.toFixed(1)} GB free`, "Free some disk space"); } catch {}
if (process.platform === "darwin") {
  const pm = run("pmset", ["-g"]).stdout; const sleep = (pm.match(/^\s*sleep\s+(\d+)/m) || [])[1];
  add("SHOULD", "Mac stays awake on power while the tunnel runs", existsSync(join(ROOT, "logs", "tunnel.pid")) || sleep === "0", `system sleep ${sleep ?? "?"} min; caffeinate runs with the tunnel`, "Keep the laptop on power; npm run mock:up starts caffeinate");
}

// --- Report
const must = rows.filter((r) => r.level === "MUST" && !r.ok), should = rows.filter((r) => r.level === "SHOULD" && !r.ok);
const line = (r) => `| ${r.ok ? "pass" : r.level === "MUST" ? "**FAIL**" : "warn"} | ${r.level} | ${r.name} | ${r.detail || ""} | ${r.ok ? "" : r.fix} |`;
const md = `# Preflight ${new Date().toISOString()}\n\n| Result | Level | Check | Detail | Fix |\n|---|---|---|---|---|\n${rows.map(line).join("\n")}\n\n**${must.length ? `${must.length} MUST failure(s): the build cannot start.` : "All MUST checks pass."}** ${should.length} SHOULD item(s) to fix before they are needed.\n`;
writeFileSync(join(ROOT, "evidence", "F0.4-preflight.md"), md);
for (const r of rows) console.log(`${r.ok ? "ok  " : r.level === "MUST" ? "FAIL" : "warn"} ${r.name}${r.detail ? ` (${r.detail})` : ""}${r.ok ? "" : `\n     fix: ${r.fix}`}`);
console.log(must.length ? `FAIL preflight: ${must.length} must-fix item(s)` : `PASS preflight (${should.length} warning(s) to fix before they are needed)`);
process.exit(must.length ? 1 : 0);
