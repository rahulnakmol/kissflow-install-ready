// Every number and claim in the narration must match facts.json. Usage: npm run lint:claims
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./env.mjs";
const facts = JSON.parse(readFileSync(join(ROOT, "facts.json"), "utf8"));
const { scenes } = JSON.parse(readFileSync(join(ROOT, "video/scenes.json"), "utf8"));
const allowed = new Set(facts.allowedNumbers);
let errors = 0;
const err = (m) => { console.log(`FAIL ${m}`); errors++; };
for (const s of scenes) {
  for (const [variant, src] of [["client", s.text], ["interviewer", s.text], ["client fallback", s.fallbackText], ["interviewer fallback", s.fallbackText]]) {
    if (!src) continue;
    const text = src[variant.split(" ")[0]] ?? src.both;
    if (!text) { err(`${s.id}: no ${variant} narration`); continue; }
    for (const m of text.matchAll(/\$?\d[\d,]*(\.\d+)?/g)) {
      const n = Number(m[0].replace(/[$,]/g, ""));
      if (!allowed.has(n)) err(`${s.id} (${variant}): number ${m[0]} is not in facts.json allowedNumbers`);
    }
    for (const p of facts.forbiddenPhrases) if (text.toLowerCase().includes(p.toLowerCase())) err(`${s.id} (${variant}): forbidden phrase "${p}"`);
    for (const p of s.mustInclude ?? []) if (!text.includes(p)) err(`${s.id} (${variant}): must include "${p}"`);
    const words = text.split(/\s+/).length;
    if (!s.card && words > 75) err(`${s.id} (${variant}): ${words} words; keep a scene under 75 words`);
  }
}
const pairs = [["$540", facts.options.transfer.costUsd], ["$1,620", facts.options.substitute.costUsd], ["$6,200", facts.options.expedite.costUsd], ["$86,000", facts.job.valueUsd]];
const all = scenes.map((s) => JSON.stringify(s.text)).join(" ");
for (const [label, value] of pairs) if (all.includes(label) && Number(label.replace(/[$,]/g, "")) !== value) err(`${label} does not equal facts value ${value}`);
console.log(errors ? `FAIL ${errors} problem(s)` : `PASS narration matches facts.json (${scenes.length} scenes, 2 variants)`);
process.exit(errors ? 1 : 0);
