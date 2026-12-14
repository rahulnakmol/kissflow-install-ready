import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { ROOT } from "../scripts/env.mjs";
export const VIDEO = join(ROOT, "video");
export const VARIANTS = ["client", "interviewer"];
export const loadScenes = () => JSON.parse(readFileSync(join(VIDEO, "scenes.json"), "utf8"));
export function narration(scene, variant, useFallback = false) {
  const src = useFallback && scene.fallbackText ? scene.fallbackText : scene.text;
  return src[variant] ?? src.both;
}
export function duration(file) {
  if (!existsSync(file)) return null;
  const out = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim();
  return Number(out);
}
export function argVariant() {
  const v = process.argv[2];
  if (!VARIANTS.includes(v)) { console.error(`First argument must be ${VARIANTS.join(" or ")}`); process.exit(1); }
  return v;
}
