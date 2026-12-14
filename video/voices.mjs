// Lists xAI voices and renders the same line in each, so Rahul can pick one. Usage: npm run voices
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { env, need } from "../scripts/env.mjs";
import { VIDEO } from "./lib.mjs";
need("XAI_API_KEY");
const H = { Authorization: `Bearer ${env.XAI_API_KEY}`, "Content-Type": "application/json" };
const list = await (await fetch("https://api.x.ai/v1/tts/voices", { headers: H })).json();
const ids = (list.voices ?? []).map((v) => v.voice_id ?? v.id ?? v.name).filter(Boolean);
const voices = ids.length ? ids.slice(0, 12) : ["eve", "ara", "rex", "sal", "leo"];
console.log(`Voices: ${voices.join(", ")}`);
const line = "A transfer from the Omaha depot costs $540 and arrives in time. Expediting costs $6,200 and misses the install date.";
mkdirSync(join(VIDEO, "voices"), { recursive: true });
for (const voice_id of voices) {
  const r = await fetch("https://api.x.ai/v1/tts", { method: "POST", headers: H, body: JSON.stringify({ text: line, voice_id, language: "en" }) });
  if (!r.ok) { console.log(`skip ${voice_id}: ${r.status}`); continue; }
  writeFileSync(join(VIDEO, "voices", `${voice_id}.mp3`), Buffer.from(await r.arrayBuffer()));
  console.log(`wrote video/voices/${voice_id}.mp3`);
}
console.log("Listen, then set VOICE_ID in .env. A calm, measured voice suits an executive audience.");
