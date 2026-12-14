// Minimal .env loader so every script works on Node 20 without extra packages.
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
// .env holds secrets (Rahul only). kissflow/urls.env holds page URLs the agent may edit.
for (const file of [join(ROOT, ".env"), join(ROOT, "kissflow", "urls.env")]) {
  if (!existsSync(file)) continue;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || !m[2]) continue;
    const value = m[2].replace(/^["']|["']$/g, "");
    // The VM may inject a different MOCK_SAP_KEY. The repo file is the one Kissflow and the hosted mock share.
    if (m[1] === "MOCK_SAP_KEY") {
      if (value && !value.includes("replace-with")) process.env.MOCK_SAP_KEY = value;
      continue;
    }
    if (process.env[m[1]] === undefined) process.env[m[1]] = value;
  }
}
export const env = process.env;
export function need(...names) {
  const missing = names.filter((n) => !env[n]);
  if (missing.length) { console.error(`Missing in .env: ${missing.join(", ")}`); process.exit(1); }
}
