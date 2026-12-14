import { createServer } from "node:http";
import { createHandler } from "./sap-mock.mjs";
import { durableStore } from "./durable.mjs";

const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
if (!(process.env.MOCK_SAP_KEY ?? "") && !published) throw new Error("MOCK_SAP_KEY is required");
const handle = createHandler({ apiKey: () => process.env.MOCK_SAP_KEY ?? "", store: durableStore() });
const port = Number(process.env.PORT || 8080);

createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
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
