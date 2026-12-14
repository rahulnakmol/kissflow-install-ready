# Host the mock SAP service on Grok Build Apps

A hosted mock has a stable HTTPS address, so your laptop doesn't need to stay on and the demo looks like a real integration. The laptop tunnel (`npm run mock:up`) remains the fallback.

**What the docs say** (Grok Build Apps, `docs.grok.com/build/agents-window/cloud-agent/apps`):

- Only cloud agents can build and publish Apps, not the local Agents Window.
- Apps open behind Grok Build sign-in unless the visibility is **Public** ("anyone with the link"). Individual plans can publish publicly. Team and Enterprise plans can only if an admin allows it.
- Scripts can get past sign-in with a Grok Build API key in an `x-cursor-app-token` header. **Don't use this for Kissflow.** It would store your personal key in a trial account you don't own. Use Public visibility, with the mock's own `X-API-Key` check.
- Secrets are entered when the agent asks, and the agent never sees them. Publishing is blocked if a file contains a key.
- The docs don't name the runtime or say whether state survives restarts. So the brief below asks the cloud agent to make state durable, and `npm run test:remote -- --persist 120` checks it.

## Steps (about 20 minutes)

1. **Repo.** The App deploys from the `mock-sap/` folder of `rahulnakmol/kissflow-install-ready`. The build's cloud agent can do this itself (KICKOFF.md, step 3). To deploy it from a separate repo instead, run `npm run mock:publish`, which needs `gh auth login`.
2. **Cloud agent.** If the build agent isn't doing it, start a cloud agent on the repo and paste the brief below, adding: "The app is in the mock-sap/ folder."
3. **Secret.** When it asks for `MOCK_SAP_KEY`, paste the value from `kissflow/mock.local.env`. If that file doesn't exist yet, run `npm run mock:up` once to create it. Using the same value means the local scripts and Kissflow keep working.
4. **Publish.** Pick a domain, let the checks pass, publish, and set visibility to **Public**.
5. **Check.** Paste the live URL into the local agent's chat. It writes the URL to `kissflow/urls.env` and `.env`, then runs `npm run test:remote -- --persist 120`. Every Kissflow field uses this URL from then on.

If Public isn't available on your plan, or the contract test fails and can't be fixed in 30 minutes, keep the tunnel and move on.

## Brief for the cloud agent (paste as is)

> Deploy only the `mock-sap/` folder of this repo as an app (nothing outside it). It is a mock SAP API for a sales demo, called server-to-server by Kissflow.
>
> 1. Keep the behaviour exactly as it is. `sap-mock.mjs` exports `createHandler({ apiKey })`, which takes a standard `Request` and returns a `Response`. Serve that handler for every path and method at the app root. `/` already returns an HTML journal page. Don't add a UI, a framework page, a sign-in or extra headers. `npm test` must still pass (10 tests).
> 2. Read the API key from a secret named `MOCK_SAP_KEY`. Ask me for its value. Never write it in a file.
> 3. State must be durable. The posting journal, stock levels and idempotency keys must survive across requests, instances and restarts. If the hosting can run more than one instance or restart, keep that state in the app's Postgres, for example one JSON row read and written in a transaction, with `POST /v1/reset` restoring the seed data. `memoryStore()` in `sap-mock.mjs` is synchronous; a Postgres store needs async methods, so make the handler await them. Don't change response shapes or document numbering.
> 4. Requests must work without Grok Build sign-in: I will set visibility to Public. The API's own `X-API-Key` check is the protection.
> 5. Before publishing, call the preview with: `GET /health` (no key, 200), `GET /v1/postings` without a key (401), and `GET /v1/availability?material=GM-500G&plant=DSM1&qty=180&needBy=2026-12-17` with the key (Transfer $540, Substitute $1,620, Expedite $6,200). Then post the same `STOCK_TRANSFER` twice with one `Idempotency-Key` and confirm the same `sapDocument` comes back and the journal has one row.
> 6. Suggested domain: `install-ready-sap`. Tell me the live URL when it's published.
