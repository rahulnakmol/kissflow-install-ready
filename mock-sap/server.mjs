import { createServer } from "node:http";
import { createHandler } from "./sap-mock.mjs";
import { durableStore } from "./durable.mjs";

if (!(process.env.MOCK_SAP_KEY ?? "").trim()) throw new Error("MOCK_SAP_KEY is required");
const handle = createHandler({ apiKey: () => process.env.MOCK_SAP_KEY ?? "", store: durableStore() });
const port = Number(process.env.PORT || 8080);
const MAX_BODY = 64 * 1024;

createServer(async (req, res) => {
  const declared = Number(req.headers["content-length"] || 0);
  if (declared > MAX_BODY) {
    res.writeHead(413, { "content-type": "application/json" });
    res.end('{"ok":false,"code":"BODY_TOO_LARGE","message":"Body is too large."}');
    req.resume();
    return;
  }
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX_BODY) {
      res.writeHead(413, { "content-type": "application/json" });
      res.end('{"ok":false,"code":"BODY_TOO_LARGE","message":"Body is too large."}');
      req.destroy();
      return;
    }
    chunks.push(c);
  }
  const hasBody = !["GET", "HEAD"].includes(req.method);
  try {
    const out = await handle(new Request(`http://localhost${req.url}`, {
      method: req.method, headers: req.headers, body: hasBody ? Buffer.concat(chunks) : undefined,
    }));
    res.writeHead(out.status, Object.fromEntries(out.headers));
    res.end(await out.text());
  } catch (e) {
    console.error(e instanceof Error ? e.message : "request failed");
    res.writeHead(500, { "content-type": "application/json" });
    res.end('{"ok":false,"code":"INTERNAL"}');
  }
}).listen(port, () => console.log(`mock-sap on :${port}`));
