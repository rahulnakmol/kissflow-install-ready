// Asserts the mock SAP journal after an acceptance test. Usage: npm run verify:sap -- <T2|T3|T8|T10|reset|show>
import { env, need } from "./env.mjs";
need("MOCK_SAP_URL", "MOCK_SAP_KEY");
const base = env.MOCK_SAP_URL.replace(/\/+$/, "");
const H = { "x-api-key": env.MOCK_SAP_KEY, "content-type": "application/json" };
const which = (process.argv[2] || "show").toUpperCase();
if (which === "RESET") {
  const r = await fetch(`${base}/v1/reset`, { method: "POST", headers: H });
  console.log(r.status === 200 ? "PASS mock SAP reset" : `FAIL reset ${r.status}`); process.exit(r.status === 200 ? 0 : 1);
}
const { postings = [] } = await (await fetch(`${base}/v1/postings`, { headers: H })).json();
const of = (type) => postings.filter((p) => p.type === type && p.jobId === "IJ-1042");
const checks = {
  SHOW: () => { console.table(postings.map(({ sapDocument, type, jobId, qty, fromPlant, toPlant }) => ({ sapDocument, type, jobId, qty, fromPlant, toPlant }))); return []; },
  T2: () => { const q = of("QUALITY_NOTIFICATION"); return [[q.length === 1, `one QUALITY_NOTIFICATION for IJ-1042 (found ${q.length})`], [q[0]?.sapDocument?.startsWith("20"), "document starts with 20"]]; },
  T3: () => { const t = of("STOCK_TRANSFER"); return [[t.length === 1, `exactly one STOCK_TRANSFER for IJ-1042 (found ${t.length})`], [t[0]?.qty === 180, "qty 180"], [t[0]?.fromPlant === "OMA1" && t[0]?.toPlant === "DSM1", "OMA1 to DSM1"], [t[0]?.sapDocument?.startsWith("49"), "document starts with 49"]]; },
  T8: () => { const g = of("GOODS_ISSUE"); return [[g.length === 1, `one GOODS_ISSUE for IJ-1042 (found ${g.length})`], [g[0]?.sapDocument?.startsWith("50"), "document starts with 50"]]; },
  T10: () => { const seen = new Map(); let dup = 0; for (const p of postings) { const k = JSON.stringify([p.type, p.jobId, p.material, p.qty, p.fromPlant, p.toPlant]); if (seen.has(k)) dup++; seen.set(k, 1); } return [[dup === 0, `no duplicate postings after rerun (duplicates: ${dup})`]]; },
};
if (!checks[which]) { console.error(`Unknown check ${which}. Use T2, T3, T8, T10, reset or show.`); process.exit(1); }
const results = checks[which]();
let ok = true;
for (const [pass, label] of results) { console.log(`${pass ? "ok  " : "FAIL"} ${label}`); ok &&= !!pass; }
if (results.length) console.log(ok ? `PASS ${which}` : `FAIL ${which}`);
process.exit(ok ? 0 : 1);
