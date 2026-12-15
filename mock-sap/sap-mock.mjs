// Mock SAP service for the Install Ready demo. One fetch-style handler, no dependencies.
// Runs under Node (server.mjs), a Next.js catch-all route or a Cloudflare Worker.
import { PLANTS, MATERIALS, STOCK, BATCHES, TRANSFER, SUBSTITUTE_DAYS, EXPEDITE } from "./data.mjs";

const DOC_PREFIX = { STOCK_TRANSFER: "49", PURCHASE_REQ: "10", QUALITY_NOTIFICATION: "20", GOODS_ISSUE: "50" };
const DAY = 86400000;

// In-process store. durable.mjs reloads one of these inside a database transaction.
export function memoryStore(initial) {
  let stock, postings, byKey, seq;
  const reset = () => { stock = structuredClone(STOCK); postings = []; byKey = new Map(); seq = 18000; };
  const load = (state) => {
    stock = structuredClone(state.stock);
    postings = structuredClone(state.postings ?? []);
    byKey = new Map(Object.entries(state.byKey ?? {}));
    seq = Number(state.seq);
  };
  if (initial) load(initial);
  else reset();
  const api = {
    reset,
    stock: (m, p) => stock[m]?.[p] ?? 0,
    move: (m, p, q) => { stock[m][p] = (stock[m][p] ?? 0) + q; },
    find: (k) => byKey.get(k),
    add: (k, fingerprint, doc) => {
      byKey.set(k, { fingerprint, doc });
      postings.unshift(doc);
      while (postings.length > 200) {
        const dropped = postings.pop();
        for (const [id, row] of byKey) if (row.doc === dropped) byKey.delete(id);
      }
    },
    next: () => ++seq,
    list: () => postings,
    snapshot: () => ({
      stock: structuredClone(stock),
      postings: structuredClone(postings),
      byKey: Object.fromEntries(byKey),
      seq,
    }),
  };
  // Same object the handler already mutates. A durable store replaces this method.
  api.transaction = (fn) => Promise.resolve(fn(api));
  return api;
}

export function seedState() {
  return memoryStore().snapshot();
}

const json = (status, body) =>
  new Response(JSON.stringify(body, null, 2), { status, headers: { "content-type": "application/json" } });
const fail = (status, code, message) => json(status, { ok: false, code, message });
const isoDay = (ms) => new Date(ms).toISOString().slice(0, 10);
// Kissflow may send a date as 2026-12-17, a timestamp or "Dec 17, 2026". Returns "" when unreadable.
const toDay = (v) => {
  const s = String(v ?? "").trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return Number.isNaN(Date.parse(s.slice(0, 10))) ? "" : s.slice(0, 10);
  const ms = Date.parse(`${s} UTC`);
  return Number.isNaN(ms) ? "" : isoDay(ms);
};
const MAX_BODY = 64 * 1024;
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function availability(store, { material, plant, qty, needBy }, now = Date.now()) {
  const m = MATERIALS[material];
  const onHand = store.stock(material, plant);
  const shortBy = Math.max(0, qty - onHand);
  const today = Date.parse(isoDay(now));
  const option = (o) => ({ ...o, arrives: isoDay(today + o.days * DAY), meetsDate: today + o.days * DAY <= Date.parse(needBy) });
  const options = [];
  if (shortBy > 0) {
    const donor = Object.keys(PLANTS).filter((p) => p !== plant && store.stock(material, p) >= shortBy)
      .sort((a, b) => store.stock(material, b) - store.stock(material, a))[0];
    if (donor) options.push(option({ option: "Transfer", source: donor, sourceName: PLANTS[donor], cost: TRANSFER.cost, days: TRANSFER.days, needsEngineering: false }));
    if (m.substitute && store.stock(m.substitute, plant) >= shortBy)
      options.push(option({ option: "Substitute", source: m.substitute, sourceName: MATERIALS[m.substitute].description, cost: shortBy * (MATERIALS[m.substitute].unitCost - m.unitCost), days: SUBSTITUTE_DAYS, needsEngineering: true }));
    options.push(option({ option: "Expedite", source: "Supplier", sourceName: "Supplier, air freight", cost: EXPEDITE.base + EXPEDITE.perUnit * shortBy, days: EXPEDITE.days, needsEngineering: false }));
  }
  // A plain rule, not AI: meets the date first, then no engineering change, then lowest cost.
  const best = [...options].sort((a, b) =>
    (b.meetsDate - a.meetsDate) || (a.needsEngineering - b.needsEngineering) || (a.cost - b.cost))[0];
  return {
    ok: true, material, description: m.description, plant, plantName: PLANTS[plant], requiredQty: qty, onHand, shortBy,
    status: shortBy ? "Short" : "Available",
    recommendedOption: best?.option ?? "None needed",
    recommendedSource: best?.source ?? "",
    recommendedCost: best?.cost ?? 0,
    recommendedArrival: best?.arrives ?? "",
    recommendedReason: best
      ? `${best.option} from ${best.sourceName}: arrives ${best.arrives}, ${best.meetsDate ? "meets" : "misses"} the ${needBy} install date, costs $${best.cost.toLocaleString("en-US")}${best.needsEngineering ? ", needs engineering approval" : ""}.`
      : "Enough unrestricted stock at the home depot.",
    options,
    optionsSummary: options.length
      ? options.map((o) => `${o.option} (${o.sourceName}): $${o.cost.toLocaleString("en-US")}, arrives ${o.arrives}, ${o.meetsDate ? "meets" : "misses"} the date${o.needsEngineering ? ", needs Quality approval" : ""}`).join("\n")
      : "No shortage.",
  };
}

function journal(store) {
  const rows = store.list().map((d) => `<tr><td>${esc(d.sapDocument)}</td><td>${esc(d.type)}</td><td>${esc(d.jobId)}</td><td>${esc(d.material)}</td><td>${esc(d.qty)}</td><td>${esc(d.fromPlant)}</td><td>${esc(d.toPlant)}</td><td>${esc(d.postedAt)}</td></tr>`).join("");
  return `<!doctype html><meta charset="utf-8"><title>Mock SAP journal</title><meta http-equiv="refresh" content="5">
<style>body{font:16px system-ui;margin:40px;color:#14213d}b.tag{background:#fff3cd;padding:4px 10px;border-radius:4px}table{border-collapse:collapse;width:100%;margin-top:24px}td,th{border-bottom:1px solid #d5dbe6;padding:10px;text-align:left}</style>
<h1>Document journal</h1><b class="tag">Mock service. Not SAP. Fictional data.</b>
<table><tr><th>Document</th><th>Type</th><th>Job</th><th>Material</th><th>Qty</th><th>From</th><th>To</th><th>Posted (UTC)</th></tr>${rows || '<tr><td colspan="8">No postings yet</td></tr>'}</table>`;
}

export function createHandler({ apiKey, store = memoryStore(), now = () => Date.now() }) {
  // Fail closed until MOCK_SAP_KEY is set. Do not invent a key: a fallback in this file would ship with the app.
  // A function is read per request so a secret bound after the process starts is used.
  const readKey = typeof apiKey === "function" ? apiKey : () => (typeof apiKey === "string" ? apiKey : "");
  return async function handle(req) {
    const url = new URL(req.url);
    const path = url.pathname.replace(/^\/api(?=\/)/, "").replace(/\/+$/, "") || "/";
    const q = url.searchParams;
    if (req.method === "OPTIONS") return new Response(null, { status: 204 });
    if (req.method === "GET" && path === "/health") return json(200, { ok: true, service: "mock-sap" });
    if (req.method === "GET" && path === "/") {
      const html = await store.transaction((s) => journal(s));
      return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
    }
    const rawKey = readKey();
    const key = typeof rawKey === "string" ? rawKey.trim() : "";
    const sent = (req.headers.get("x-api-key") ?? "").trim();
    if (key === "" || sent !== key) return fail(401, "UNAUTHORIZED", "Missing or wrong X-API-Key header.");

    if (req.method === "GET" && path === "/v1/availability") {
      const material = q.get("material"), plant = q.get("plant"), qty = Number(q.get("qty")), needBy = toDay(q.get("needBy"));
      if (!MATERIALS[material]) return fail(404, "MATERIAL_UNKNOWN", `Material ${material} not found.`);
      if (!PLANTS[plant]) return fail(404, "PLANT_UNKNOWN", `Plant ${plant} not found.`);
      if (!Number.isInteger(qty) || qty <= 0) return fail(422, "QTY_INVALID", "qty must be a whole number above zero.");
      if (!needBy) return fail(422, "DATE_INVALID", "needBy must be a date, such as 2026-12-17.");
      return store.transaction((s) => json(200, availability(s, { material, plant, qty, needBy }, now())));
    }

    if (req.method === "GET" && path.startsWith("/v1/batches/")) {
      const id = decodeURIComponent(path.split("/")[3] ?? "");
      const b = BATCHES[id];
      if (!b) return fail(404, "BATCH_UNKNOWN", `Batch ${id} not found.`);
      const result = b.failedQty ? "Part accepted" : b.certificate === "Missing" ? "Hold for certificate" : "Accept";
      const summary = `${result}: ${b.goodQty} good, ${b.failedQty} failed of ${b.orderedQty} (firmware ${b.foundFirmware}, expected ${b.expectedFirmware}; certificate ${b.certificate.toLowerCase()})`;
      return json(200, { ok: true, batch: id, ...b, result, summary });
    }

    if (req.method === "POST" && path === "/v1/postings") {
      if (q.get("simulate") === "503") return fail(503, "SAP_UNAVAILABLE", "Simulated outage.");
      const declared = Number(req.headers.get("content-length") || 0);
      if (declared > MAX_BODY) return fail(413, "BODY_TOO_LARGE", "Body is too large.");
      const text = await req.text();
      if (text.length > MAX_BODY) return fail(413, "BODY_TOO_LARGE", "Body is too large.");
      let body;
      try { body = JSON.parse(text); } catch { return fail(400, "BAD_JSON", "Body must be JSON."); }
      const key = req.headers.get("idempotency-key") || body.idempotencyKey;
      const { type, jobId, material, fromPlant = "", toPlant = "" } = body;
      const qty = Number(body.qty);
      if (!key) return fail(422, "KEY_MISSING", "Send an Idempotency-Key header.");
      if (!DOC_PREFIX[type]) return fail(422, "TYPE_INVALID", `type must be one of ${Object.keys(DOC_PREFIX).join(", ")}.`);
      if (!jobId) return fail(422, "JOB_MISSING", "jobId is required.");
      if (!MATERIALS[material]) return fail(422, "MATERIAL_UNKNOWN", `Material ${material} not found.`);
      if (!Number.isInteger(qty) || qty <= 0) return fail(422, "QTY_INVALID", "qty must be a whole number above zero.");

      return store.transaction((s) => {
        const fingerprint = JSON.stringify([type, jobId, material, qty, fromPlant, toPlant]);
        const seen = s.find(key);
        if (seen) return seen.fingerprint === fingerprint
          ? json(200, { ...seen.doc, replayed: true })
          : fail(409, "KEY_REUSED", "This Idempotency-Key was used for a different posting.");

        if (type === "STOCK_TRANSFER") {
          if (!PLANTS[fromPlant] || !PLANTS[toPlant] || fromPlant === toPlant) return fail(422, "PLANT_INVALID", "A transfer needs two different valid plants.");
          if (s.stock(material, fromPlant) < qty) return fail(422, "STOCK_SHORT", `${fromPlant} has only ${s.stock(material, fromPlant)}.`);
          s.move(material, fromPlant, -qty);
          s.move(material, toPlant, qty);
        }
        const doc = {
          ok: true, sapDocument: `${DOC_PREFIX[type]}000${s.next()}`, type, jobId, material, qty, fromPlant, toPlant,
          postedAt: new Date(now()).toISOString().slice(0, 19).replace("T", " "), replayed: false, message: `${type} posted for ${jobId}`,
        };
        s.add(key, fingerprint, doc);
        return json(201, doc);
      });
    }

    if (req.method === "GET" && path === "/v1/postings") {
      const postings = await store.transaction((s) => s.list());
      return json(200, { ok: true, count: postings.length, postings });
    }
    if (req.method === "POST" && path === "/v1/reset") {
      await store.transaction((s) => { s.reset(); });
      return json(200, { ok: true, message: "Demo data reset." });
    }
    return fail(404, "NOT_FOUND", `${req.method} ${path} is not part of this mock.`);
  };
}
