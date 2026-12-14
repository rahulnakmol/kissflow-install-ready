# Mock SAP hosting and spike tests

> **This build:** the mock is hosted as a Grok Build App from `mock-sap/` (HOSTING.md is the source of truth). Fallback: `npm run mock:up` on Rahul's laptop behind a Cloudflare Quick Tunnel. Options A and B below are background only.

> Requirements only. How to work is in AGENTS.md and PROMPT_build.md. Verified against the instance and Kissflow help on 10 December 2026.

### 0.1 Host the mock SAP service

The code is in `mock-sap/`. It needs Node 20 or later and has no dependencies.

```
cd mock-sap
npm test                                  # expect 10 passing tests
MOCK_SAP_KEY=<any long random value> npm start
```

**Option A, Grok Build Apps (formerly Cursor live apps). Superseded by HOSTING.md.** Open the folder as a repository, start a cloud agent and paste:

> Deploy this Node service as a live app. Do not change the logic in `sap-mock.mjs` or `data.mjs`. Set `MOCK_SAP_KEY` as a secret. Run it as a single instance. If you cannot guarantee a single instance, replace `memoryStore()` with a Postgres-backed store that has the same methods, and make all tests pass. The routes must be reachable by another server over HTTPS without a Cursor sign-in, because Kissflow will call them. Protect them only with the existing `X-API-Key` check.

**Check this straight away:** Cursor gates apps behind a Cursor sign-in by default. Its changelog says individual plans can share publicly, but does not say that public API calls work. From a machine that is not signed in, run:

```
curl https://<host>/health
curl -H "X-API-Key: <key>" "https://<host>/v1/availability?material=GM-500G&plant=DSM1&qty=180&needBy=2026-12-17"
```

If you get a login page, use Option B. Do not spend more than 30 minutes on Option A.

**Option B, any simple Node host** that runs one always-on instance. Start command `npm start`, one environment variable `MOCK_SAP_KEY`. Choose a plan that does not sleep, or open `/health` two minutes before any demo.

### 0.2 Spike tests in Kissflow

Create a scratch app called `ZZ Spike`. It can be archived later.

| Test | Pass looks like | If it fails |
|---|---|---|
| S1 A **Remote lookup** field calls `/v1/availability` | Test API returns 200 and the JSON path finder shows the fields | Fetch the values with an integration when the item is submitted |
| S2 An **integration** makes an HTTP POST with two custom headers | 201, and `sapDocument` can be mapped in the next step | Use "Make an HTTP call (Custom)" |
| S3 A **formula field** on a dataform recalculates after an integration updates the record | The new value shows without opening the record | Have the integration write the value itself |
| S4 A **process step** can be assigned to an app role | The item reaches a user in that role | Assign the step to Rahul by name |
| S4b (single login) The person who started an item can complete the next step assigned to their role | The step appears in My Tasks and can be submitted | Assign that step to a named user (Rahul) instead of the role |
| S5 (single login) Step-level field permissions hide a field on one step and show it on the next | The field is hidden, then visible | Use separate form sections with visibility rules |
| S6 A formula field accepts `||` inside `IF()` | No formula error | Use the nested Readiness formula in spec 03 §1.3 |

**Gate 0:** the mock is reachable from outside, and each test has a pass or a chosen fallback. Send Rahul the results.

