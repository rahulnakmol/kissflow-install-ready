import test from "node:test";
import assert from "node:assert/strict";
import { createHandler } from "./sap-mock.mjs";

const NOW = Date.parse("2026-12-14T15:00:00Z");
const make = () => {
  const h = createHandler({ apiKey: "k", now: () => NOW });
  const call = async (method, path, { body, key, auth = "k" } = {}) => {
    const r = await h(new Request("http://x" + path, {
      method, headers: { "x-api-key": auth, "content-type": "application/json", ...(key ? { "idempotency-key": key } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    }));
    return { status: r.status, body: await r.json().catch(() => null) };
  };
  return call;
};
const avail = "/v1/availability?material=GM-500G&plant=DSM1&qty=180&needBy=2026-12-16";
const transfer = { type: "STOCK_TRANSFER", jobId: "IJ-1042", material: "GM-500G", qty: 180, fromPlant: "OMA1", toPlant: "DSM1" };

test("rejects a missing key, but health stays open", async () => {
  const call = make();
  assert.equal((await call("GET", avail, { auth: "wrong" })).status, 401);
  assert.equal((await call("GET", "/health", { auth: "wrong" })).status, 200);
  const health = await createHandler({ apiKey: "k" })(new Request("http://x/health", { headers: { "x-diag": "1" } }));
  const hb = await health.json();
  assert.equal(hb.service, "mock-sap");
  assert.equal("keySet" in hb, false);
  assert.equal((await call("GET", "/", { auth: "wrong" })).status, 200);
});
test("hero shortage: transfer recommended, all three options priced", async () => {
  const { body } = await make()("GET", avail);
  assert.equal(body.shortBy, 180);
  assert.equal(body.recommendedOption, "Transfer");
  assert.equal(body.recommendedSource, "OMA1");
  assert.deepEqual(body.options.map((o) => [o.option, o.cost, o.meetsDate]), [["Transfer", 540, true], ["Substitute", 1620, true], ["Expedite", 6200, false]]);
});
test("no shortage gives no options", async () => {
  const { body } = await make()("GET", "/v1/availability?material=WM-100W&plant=DSM1&qty=100&needBy=2026-12-16");
  assert.equal(body.status, "Available");
  assert.equal(body.options.length, 0);
});
test("hero batch is part accepted", async () => {
  const { body } = await make()("GET", "/v1/batches/GM-B7731");
  assert.deepEqual([body.goodQty, body.failedQty, body.result], [140, 180, "Part accepted"]);
});
test("a retry returns the same document and moves stock once", async () => {
  const call = make();
  const a = await call("POST", "/v1/postings", { body: transfer, key: "i1" });
  const b = await call("POST", "/v1/postings", { body: transfer, key: "i1" });
  assert.deepEqual([a.status, b.status], [201, 200]);
  assert.equal(a.body.sapDocument, b.body.sapDocument);
  assert.equal(b.body.replayed, true);
  assert.equal((await call("GET", "/v1/postings")).body.count, 1);
  assert.equal((await call("GET", avail)).body.onHand, 180);
});
test("same key, different payload is refused", async () => {
  const call = make();
  await call("POST", "/v1/postings", { body: transfer, key: "i1" });
  assert.equal((await call("POST", "/v1/postings", { body: { ...transfer, qty: 10 }, key: "i1" })).status, 409);
});
test("bad input and outage are distinct", async () => {
  const call = make();
  assert.equal((await call("POST", "/v1/postings", { body: transfer })).status, 422);
  assert.equal((await call("POST", "/v1/postings", { body: { ...transfer, note: "x".repeat(70000) }, key: "big" })).status, 413);
  assert.equal((await call("POST", "/v1/postings", { body: { ...transfer, qty: 999 }, key: "z" })).body.code, "STOCK_SHORT");
  assert.equal((await call("POST", "/v1/postings?simulate=503", { body: transfer, key: "z" })).status, 503);
});
test("reset restores the demo", async () => {
  const call = make();
  await call("POST", "/v1/postings", { body: transfer, key: "i1" });
  await call("POST", "/v1/reset");
  assert.equal((await call("GET", avail)).body.onHand, 0);
  const h = createHandler({ apiKey: "k", now: () => NOW });
  await h(new Request("http://x/v1/postings", { method: "POST", headers: { "x-api-key": "k", "content-type": "application/json", "idempotency-key": "i1" }, body: JSON.stringify(transfer) }));
  const page = await h(new Request("http://x/"));
  const html = await page.text();
  assert.match(html, /Reset the journal/);
  assert.match(html, /Mock service\. Not SAP\. Fictional data\./);
  assert.match(html, /Stock transfer/);
  assert.equal((await h(new Request("http://x/v1/reset", { method: "POST" }))).status, 401);
  assert.equal((await h(new Request("http://x/demo/reset", { method: "POST" }))).status, 200);
  assert.equal((await (await h(new Request("http://x/v1/postings", { headers: { "x-api-key": "k" } }))).json()).count, 0);
});
test("reads the date formats Kissflow may send", async () => {
  const call = make();
  for (const d of ["2026-12-16", "2026-12-16T00:00:00Z", "Dec 16, 2026", "16 Dec 2026"])
    assert.match((await call("GET", `/v1/availability?material=GM-500G&plant=DSM1&qty=180&needBy=${encodeURIComponent(d)}`)).body.recommendedReason, /2026-12-16 install date/);
  assert.equal((await call("GET", "/v1/availability?material=GM-500G&plant=DSM1&qty=180&needBy=soon")).status, 422);
});

test("summaries show every option and the batch split, for on-screen fields", async () => {
  const call = make();
  const { body } = await call("GET", avail);
  for (const part of ["Transfer", "$540", "Substitute", "$1,620", "needs Quality approval", "Expedite", "$6,200", "misses the date"]) assert.ok(body.optionsSummary.includes(part), part);
  assert.equal(body.optionsSummary.split("\n").length, 3);
  assert.equal(body.optionsSummary.includes(" | "), false);
  const batch = await call("GET", "/v1/batches/GM-B7731");
  assert.ok(batch.body.summary.startsWith("Part accepted: 140 good, 180 failed of 320"));
});
