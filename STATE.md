# Current state

Updated by the orchestrator after every verified task. A fresh session reads this first.

## Where we are
- Last verified task: F0.1 (F0.2 skipped: cloud agent, hosted mock is F0.7)
- Next task: F0.3, after Rahul signs in. F0.7 publish is waiting on Rahul (MOCK_SAP_KEY and Public visibility). Do not build in Kissflow until F0.6 passes.
- Mock SAP URL in use: (none yet; hosted publish not live)
- Subagent browser: (unknown; set yes or no at kickoff step 6)
- Agreed clock: confirmed by Rahul on Mon 14 Dec at 09:25 IST. The clock table in IMPLEMENTATION_PLAN.md stands, with the pre-read and video sent by Tue 15 Dec 10:00 IST. Do not ask again unless a checkpoint is missed.
- Kissflow app: not created

## What exists in Kissflow
(app, forms, processes, integrations, pages: names and where to find them; IDs are in kissflow/ledger.md)

## Open issues and decisions
- F0.7: mock-sap keeps the journal in Postgres (one JSON row per transaction). Publish is not live until Rahul enters MOCK_SAP_KEY and approves Public visibility.
- F0.3: developer sandbox is not signed in yet.
