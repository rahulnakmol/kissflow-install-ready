# Current state

Updated by the orchestrator after every verified task. A fresh session reads this first.

## Where we are
- Last verified task: F1.3. Spike post returned sapDocument 4900018001 at 11:45 IST. The mock was reset after that.
- Next task: F1.4, blocked. The list shows Source qty 10 and Doubled 20. Spike update cannot select Spike calc because the Install Ready connection lists no dataforms. Waiting for Rahul to reply deploy.
- Mock SAP URL in use: https://install-ready-sap-5124.apps.grok.bot
- Subagent browser: no. The verifier subagent cannot be started from this cloud agent. Build and verify each task here, with a full read-back after every save.
- Agreed clock: confirmed by Rahul on Mon 14 Dec at 09:25 IST. The clock table in IMPLEMENTATION_PLAN.md stands, with the pre-read and video sent by Tue 15 Dec 10:00 IST. Do not ask again unless a checkpoint is missed.
- Kissflow app: ZZ Spike (Draft). Install Ready is not created.

## What exists in Kissflow
- App `ZZ Spike`, Draft, no description. Listed at https://kfdw-045.kissflow.com/view/home/explorer/owned/apps under Explore > Managed by me > Apps. Created from scratch.
- Connection `Install Ready`, Connection ID `install-ready`, in ZZ Spike. Builder URL: https://development-kfdw-045.kissflow.com/appbuilder/ZZ_Spike_A00/connection/list. The key is not shown on the list.
- Process `Spike lookup` in ZZ Spike. Field `Stock check` (`Stock_check`) is a Remote lookup GET to `/v1/availability`. Field `Suggested option` (`Untitled_Field`) formula is `Stock_check.extractText("$.recommendedOption", 1)`.
- Integration `Spike post` in ZZ Spike. Make an HTTP call (Custom), POST `/v1/postings`, headers `X-API-Key`, `Idempotency-Key`, `Content-Type`. Output includes `sapDocument`. Trigger is a webhook because the process trigger asked for another access key. Connection `Spike HTTP none` has no authentication.
- Dataform `Spike calc`. Field `Source qty` (`Source_qty`), number. Field `Doubled` (`Doubled`), formula `Source_qty * 2`. One item: Source qty 10, Doubled 20, shown on the Home page table. Admin role has Manage on this dataform. The default Untitled field is still on the form.
- Integration `Spike update` is unfinished and off. Trigger is Kissflow Dataform "When an item is added", account Install Ready. The dataform picker says "No item found". IDs are in kissflow/ledger.md.

## Open issues and decisions
- Signed in at https://kfdw-045.kissflow.com/view/home. Development URL shows the orange "Kfdw-045 Development" tag. No apps yet. Trial ends in 7 days (21 December).
- F0.5 passed at 10:26 IST. Create lists App, Process, Board, Portal, Dataset, and Integration. Integration was not clicked.
- F0.5 lines 5 and 6: Rahul confirmed at 10:21 IST on 14 Dec 2026 that he is super admin and can do anything in the instance, including an access key and adding himself to roles.
- F0.8 passed at 10:54 IST. Contract test printed PASS, including the 120 second journal check. Scripts prefer the key in `.env` over a different shell `MOCK_SAP_KEY`.
- F0.4 passed at 10:54 IST. Three SHOULD warnings, none blocking: recorder session (F10.0), xAI key (F9.1), grok CLI optional.
