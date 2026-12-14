// Agents Window Ralph mode. Active only while the file RALPH_ACTIVE exists in the repo root.
// When the agent stops, this returns a follow-up message so it starts the next task.
import { existsSync, readFileSync } from "node:fs";
let input = "";
process.stdin.on("data", (c) => (input += c));
process.stdin.on("end", () => {
  const done = (o = {}) => { process.stdout.write(JSON.stringify(o)); process.exit(0); };
  let info = {};
  try { info = JSON.parse(input || "{}"); } catch {}
  if (info.status && info.status !== "completed") return done();
  if (Number(info.loop_count) >= 60) return done();
  if (!existsSync("RALPH_ACTIVE") || existsSync("STOP") || existsSync("BLOCKED.md") || existsSync("DONE.md")) return done();
  const plan = existsSync("IMPLEMENTATION_PLAN.md") ? readFileSync("IMPLEMENTATION_PLAN.md", "utf8") : "";
  if (!/^- \[ \]/m.test(plan)) return done();
  done({
    followup_message:
      "Next task. Re-read PROMPT_orchestrate.md, AGENTS.md and STATE.md from disk and follow PROMPT_orchestrate.md exactly: one task, built by task-builder, checked by verifier, then commit and stop.",
  });
});
