# Current state

Updated by the orchestrator after every verified task. A fresh session reads this first.

## Where we are
- Last verified task: F0.7 (health 200). F0.8 not passed: hosted availability returns 401 with the local mock key.
- Next task: F0.3 after Rahul signs in, and F0.8 after MOCK_SAP_KEY on the hosted app matches kissflow/mock.local.env. Do not build in Kissflow until F0.6 passes.
- Mock SAP URL in use: https://install-ready-sap.apps.grok.bot
- Subagent browser: (unknown; set yes or no at kickoff step 6)
- Agreed clock: confirmed by Rahul on Mon 14 Dec at 09:25 IST. The clock table in IMPLEMENTATION_PLAN.md stands, with the pre-read and video sent by Tue 15 Dec 10:00 IST. Do not ask again unless a checkpoint is missed.
- Kissflow app: not created

## What exists in Kissflow
(app, forms, processes, integrations, pages: names and where to find them; IDs are in kissflow/ledger.md)

## Open issues and decisions
- F0.8: hosted `/v1/availability` returned 401 with the key in kissflow/mock.local.env. Rahul must set MOCK_SAP_KEY on the app to that same value.
- F0.3: https://kfdw-045.kissflow.com/view/home redirects to the Kissflow sign-in page. Rahul has not signed in on this desktop.
- Kissflow home URL Rahul named: https://kfdw-045.kissflow.com/view/home
- MOCK_SAP_KEY is Rahul's personal secret and is bound to mock-sap, but the running app still returns 401 until that binding is on the existing app https://install-ready-sap.apps.grok.bot. Do not publish a second app.
