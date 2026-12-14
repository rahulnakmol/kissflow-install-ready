// Renders narration per scene with xAI Grok TTS. Usage: npm run tts -- <client|interviewer> [--fallback-release]
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { env, need } from "../scripts/env.mjs";
import { VIDEO, loadScenes, narration, duration, argVariant } from "./lib.mjs";
need("XAI_API_KEY");
const variant = argVariant();
const fallbackRelease = process.argv.includes("--fallback-release");
const dir = join(VIDEO, "audio", variant);
mkdirSync(dir, { recursive: true });
const { scenes } = loadScenes();
const speed = Number(env.VOICE_SPEED || 1.0);
let total = 0;
for (const s of scenes) {
  const text = narration(s, variant, fallbackRelease && s.id === "release");
  let r, tries = 0;
  do {
    r = await fetch("https://api.x.ai/v1/tts", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.XAI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ text, voice_id: env.VOICE_ID || "eve", language: "en", speed, output_format: { codec: "mp3", sample_rate: 48000, bit_rate: 192000 } }),
    });
    if (r.status === 429 || r.status >= 500) await new Promise((ok) => setTimeout(ok, 2000 * ++tries));
  } while ((r.status === 429 || r.status >= 500) && tries < 5);
  if (!r.ok) { console.error(`FAIL ${s.id}: ${r.status} ${await r.text()}`); process.exit(1); }
  const file = join(dir, `${s.id}.mp3`);
  writeFileSync(file, Buffer.from(await r.arrayBuffer()));
  const d = duration(file); total += d;
  console.log(`${s.id.padEnd(20)} ${d.toFixed(1)}s`);
}
console.log(`total ${(total / 60).toFixed(1)} min for ${variant}`);
