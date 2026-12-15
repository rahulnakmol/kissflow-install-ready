// Muxes each clip with its narration and joins them. Usage: npm run assemble -- <client|interviewer>
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { VIDEO, loadScenes, duration, argVariant } from "./lib.mjs";
const variant = argVariant();
const { scenes } = loadScenes();
const segDir = join(VIDEO, "out", `segments-${variant}`);
mkdirSync(segDir, { recursive: true });
const list = [];
for (const s of scenes) {
  const base = join(VIDEO, "raw", s.card ? variant : "shared");
  const clip = join(base, `${s.id}.webm`), meta = join(base, `${s.id}.json`), audio = join(VIDEO, "audio", variant, `${s.id}.mp3`);
  for (const f of [clip, meta, audio]) if (!existsSync(f)) { console.error(`FAIL missing ${f}`); process.exit(1); }
  const { trim } = JSON.parse(readFileSync(meta, "utf8"));
  const visible = duration(clip) - trim;
  const audioLen = duration(audio);
  const len = s.id === "intro" ? 4 : s.id === "journal" ? 6 : Math.max(audioLen + 1.2, Math.min(visible, audioLen + 4));
  if (visible > len + 0.5 && s.id !== "intro" && s.id !== "journal") console.log(`  warning: ${s.id} shows ${visible.toFixed(1)}s of action but is cut at ${len.toFixed(1)}s; shorten run() or lengthen the narration`);
  const out = join(segDir, `${String(list.length).padStart(2, "0")}-${s.id}.mp4`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", trim.toFixed(2), "-i", clip, "-i", audio,
    "-filter_complex", "[0:v]fps=30,crop=1366:768:0:0,scale=1920:1080,format=yuv420p,tpad=stop_mode=clone:stop_duration=5[v];[1:a]adelay=80|80,loudnorm=I=-16:TP=-1.5:LRA=11,apad,aresample=48000[a]",
    "-map", "[v]", "-map", "[a]", "-t", len.toFixed(2), "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-c:a", "aac", "-b:a", "160k", "-ac", "2", out]);
  list.push(out);
  console.log(`${s.id.padEnd(20)} ${len.toFixed(1)}s`);
}
const listFile = join(segDir, "list.txt");
writeFileSync(listFile, list.map((f) => `file '${f}'`).join("\n"));
const final = join(VIDEO, "out", `install-ready-${variant}.mp4`);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", listFile, "-c", "copy", "-movflags", "+faststart", final]);
console.log(`PASS ${final} (${(duration(final) / 60).toFixed(1)} min)`);
