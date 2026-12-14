// Contract tests for the hosted mock SAP: the same behaviour Kissflow and the demo depend on.
// Usage: npm run test:remote [-- --persist 60]   (--persist waits N seconds and checks the journal survived)
import { env, need } from "./env.mjs";
need("MOCK_SAP_URL", "MOCK_SAP_KEY");
const base = env.MOCK_SAP_URL.replace(/\/+$/, "");
const H = { "x-api-key": env.MOCK_SAP_KEY, "content-type": "application/json" };
const persist = process.argv.includes("--persist") ? Number(process.argv[process.argv.indexOf("--persist") + 1] || 60) : 0;
let fails = 0;
const check = (ok, label) => { console.log(`${ok ? "ok  " : "FAIL"} ${label}`); if (!ok) fails++; };
const timed = async (url, opts = {}) => { const t = Date.now(); const r = await fetch(url, opts); return { r, ms: Date.now() - t, body: await r.json().catch(() => ({})) }; };
const post = (key, body) => timed(`${base}/v1/postings`, { method: "POST", headers: { ...H, "idempotency-key": key }, body: JSON.stringify(body) });
const transfer = { type: "STOCK_TRANSFER", jobId: "IJ-1042", material: "GM-500G", qty: 180, fromPlant: "OMA1", toPlant: "DSM1" };

const h = await timed(`${base}/health`);
check(h.r.status === 200 && h.body.service === "mock-sap", `public /health (${h.ms} ms). A sign-in redirect here means the app is not Public`);
check((await fetch(`${base}/v1/postings`)).status === 401, "rejects calls without X-API-Key");
check((await timed(`${base}/v1/reset`, { method: "POST", headers: H })).r.status === 200, "reset");
const a = await timed(`${base}/v1/availability?material=GM-500G&plant=DSM1&qty=180&needBy=2026-12-17`, { headers: H });
const costs = Object.fromEntries((a.body.options ?? []).map((o) => [o.option, o.cost]));
check(a.r.status === 200 && costs.Transfer === 540 && costs.Substitute === 1620 && costs.Expedite === 6200, `availability costs 540 / 1620 / 6200 (${a.ms} ms)`);
check(a.body.recommendedOption === "Transfer" && /\$6,200.*misses/.test(a.body.optionsSummary ?? ""), "suggestion is Transfer; summary shows Expedite misses the date");
check(a.ms < 3000, "availability answers in under 3 seconds (Kissflow lookups wait on it)");
const b = await timed(`${base}/v1/batches/GM-B7731`, { headers: H });
check((b.body.summary ?? "").startsWith("Part accepted: 140 good, 180 failed of 320"), "batch summary 140 good, 180 failed");
const p1 = await post("contract-transfer-1", transfer);
check(p1.r.status === 201 && String(p1.body.sapDocument).startsWith("49"), `transfer posts, document ${p1.body.sapDocument}`);
const p2 = await post("contract-transfer-1", transfer);
check(p2.body.sapDocument === p1.body.sapDocument, "same Idempotency-Key returns the same document");
const q = await post("contract-qn-1", { type: "QUALITY_NOTIFICATION", jobId: "IJ-1042", material: "GM-500G", qty: 180, toPlant: "DSM1" });
check(String(q.body.sapDocument).startsWith("20"), "quality notification document starts with 20");
const g = await post("contract-gi-1", { type: "GOODS_ISSUE", jobId: "IJ-1042", material: "GM-500G", qty: 320, fromPlant: "DSM1" });
check(String(g.body.sapDocument).startsWith("50"), "goods issue document starts with 50");
const j = await timed(`${base}/v1/postings`, { headers: H });
check((j.body.postings ?? []).filter((x) => x.type === "STOCK_TRANSFER").length === 1, "journal has exactly one transfer");
if (persist) {
  console.log(`waiting ${persist}s to check the journal survives (separate instances or a restart would lose it)...`);
  await new Promise((ok) => setTimeout(ok, persist * 1000));
  for (let i = 0; i < 5; i++) {
    const again = await timed(`${base}/v1/postings`, { headers: H });
    check((again.body.postings ?? []).length === 3, `journal still has 3 postings (read ${i + 1} of 5)`);
  }
}
check((await timed(`${base}/v1/reset`, { method: "POST", headers: H })).r.status === 200, "reset after the test");
console.log(fails ? `FAIL ${fails} check(s)` : `PASS hosted mock matches the contract at ${base}`);
process.exit(fails ? 1 : 0);
