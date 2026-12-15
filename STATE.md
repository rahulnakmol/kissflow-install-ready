# Current state

Updated by the orchestrator after every verified task. A fresh session reads this first.

## Where we are
- Last verified task: F10.5. At 10:54 IST on Tue 15 Dec. Both videos were reviewed and the failed scenes were re-recorded. Client video/out/install-ready-client.mp4 is 3.6 min. Interviewer video/out/install-ready-interviewer.mp4 is 3.7 min. Both are 1920x1080 with audio. Rahul asked for them in git so he can download them. The raw clips under video/raw/ stay gitignored.
- Next task: F10.6. [HUMAN] Watch both videos end to end and approve before anything is sent.
- Re-recorded scenes: control-room, sap-document, journal, site, release. The journal and Kissflow both show document 4900018001. The opening control room shows Ready 2 and IJ-1042 on 12/17/2026. That table has no quantity column, so 320 is not on the opening screen. The site scene ends with the three Yes answers. The release screen shows Job status Released and job value 86,000.
- IJ-1042 Gate 1 was set to Blocked so the opening list would include the job, and the release scene then set Job status to Released. A site form was left on the Yes answers and was not submitted.
- Reset the mock only after those posts are in the journal. A reset while a post is still in flight refills the depot and the stock check says no shortage.
- Tue 10:00 checkpoint missed. The pre-read and the video were not sent. Tell Nisha the demo will be live only.
- Tue 07:00 checkpoint missed. The fallback was a manual screen recording. The clips are now in video/raw/.
- Install Ready is deployed to production. The development runtime is what the slice used. Production sign-in was a login page, so production rows were not opened.
- Mon 21:30 cut line applied. F7.3 through F7.6 and F8 are skipped. The shortage story continues.
- Mon 19:00 checkpoint missed. Slice 1 is not green. Continuing the shortage path because Rahul asked for the demo and finished the connection.
- Mon 15:30 checkpoint was missed while F3.7 was still open. Gate 1 has now passed. Continuing, as Rahul asked not to wait.
- Mock SAP URL in use: https://install-ready-sap-5124.apps.grok.bot
- Subagent browser: no. The verifier subagent cannot be started from this cloud agent. Build and verify each task here, with a full read-back after every save.
- Agreed clock: confirmed by Rahul on Mon 14 Dec at 09:25 IST. The clock table in IMPLEMENTATION_PLAN.md stands, with the pre-read and video sent by Tue 15 Dec 10:00 IST. Do not ask again unless a checkpoint is missed.
- Kissflow app: Install Ready, deployed to production. Development builder: https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/explorer/home. The slice and the reset were done in the development runtime. ZZ Spike stays deployed.

## What exists in Kissflow
- App `Install Ready`, Draft, description `Checks that parts, paperwork and sites are ready before a crew leaves the depot`. Listed at https://kfdw-045.kissflow.com/view/home/explorer/owned/apps. Created from scratch. Builder: https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/explorer/home
- Roles in Install Ready: Deployment Planner, Warehouse Lead, Quality Engineer, Field Supervisor, Operations Manager. Rahul is the only member of each. Built-in Admin still has him. Built-in User has no members. Members page: https://development-kfdw-045.kissflow.com/view/application/Install_Ready_A00/manage/roles. The draft app Manage page does not link to Roles; open that URL. Builder roles list: https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/role/list
- Dataform `Material` in Install Ready. Fields: `Material` (text, required, not unique), `Description`, `Approved_substitute`, `Unit_cost_USD` (number). Admin is Edit. The five roles and User are Read-only. URL: https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/form/Material_A00
- Install Job form access: Admin and Deployment Planner are Edit. Warehouse Lead, Quality Engineer, Field Supervisor, Operations Manager, and User are Read-only. Gate and Job status fields are not separately read-only.
- Process `Readiness Exception`. URL: https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/process/Readiness_Exception_A00. Sections The problem, Parts (Shortage), Receiving (Receiving), Site (Site), and SAP record. Job lookup field ID is Untitled_Field. Batch check is Batch_check, path $.summary. Site fields default to No. Admin and Deployment Planner can Initiate. The Home page has one Form that opens this process.
- Page `Admin data`. URL: https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/page/Admin_data_A00. Material All items and Install Job All items, Import on for both. Main Navigation menu item Admin data is visible to Admin only.
- Page `Which crews can roll?`. Builder: https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/page/Which_crews_can_roll_A00. Runtime: https://development-kfdw-045.kissflow.com/view/application/Install_Ready_A00/page/Which_crews_can_roll_A00. Menu item is Deployment Planner and Operations Manager only.
- Dataform `Install Job`. URL: https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/form/Install_Job_A00. First ten fields: `Job_ID`, `Site`, `Region`, `Home_plant`, `Job_type`, `Install_date`, `Material`, `Job_qty`, `Job_value_USD`, `Crew_lead`. Also `Gate_1_Receiving`, `Gate_2_Parts`, `Gate_3_Site` share list Gate status (Open, Blocked, Closed), default Open. `Main_blocker` has the seven spec values and no default. `Job_status` is Planned, Released, default Planned. `Gates_closed` is the spec sum of closed gates. `Readiness` is the spec formula with the double-pipe or. Job ID is not unique. IDs are in kissflow/ledger.md.
- App `ZZ Spike`, deployed to production. Created from scratch. Development runtime: https://development-kfdw-045.kissflow.com/view/application/ZZ_Spike_A00
- Connection `Install Ready`, Connection ID `install-ready`, in ZZ Spike. Builder URL: https://development-kfdw-045.kissflow.com/appbuilder/ZZ_Spike_A00/connection/list. The key is not shown on the list.
- Process `Spike lookup` in ZZ Spike. Field `Stock check` (`Stock_check`) is a Remote lookup GET to `/v1/availability`. Field `Suggested option` (`Untitled_Field`) formula is `Stock_check.extractText("$.recommendedOption", 1)`.
- Integration `Spike post` in ZZ Spike. Make an HTTP call (Custom), POST `/v1/postings`, headers `X-API-Key`, `Idempotency-Key`, `Content-Type`. Output includes `sapDocument`. Trigger is a webhook because the process trigger asked for another access key. Connection `Spike HTTP none` has no authentication.
- Dataform `Spike calc`. Field `Source qty` (`Source_qty`), number. Field `Doubled` (`Doubled`), formula `Source_qty * 2`. Field `Or check` (`Or_check`), text formula `IF(Source_qty = 90 || Source_qty = 10, "yes", "no")`. Production All items, `https://kfdw-045.kissflow.com/view/application/ZZ_Spike_A00`, shows one row: Source qty 90, Doubled 180. The development row 10 and 20 was not changed. Rahul is a member of the production Admin role. The default Untitled field is still on the form.
- Integration `Spike update` is off. After deploy it can select Spike calc. An Update an item test set Source qty to 90. Those integration edits are in the development builder and were not deployed again.
- Role `Spike crew` in ZZ Spike. Rahul is a member, and he remains in Admin. Both roles can initiate `Spike steps`.
- Process `Spike steps`. Text field `Note`. Text field `Crew note` (`Crew_note`), Hidden on Start and Editable on Close. Second step `Close` is assigned to the role Spike crew. Two development items are completed. The one with Note `fields` was submitted from Close; Crew note on that item is empty. My items is https://development-kfdw-045.kissflow.com/view/myitems/assignedtome. The Main Navigation tab may still have an unsaved Spike steps entry. Do not save it. IDs are in kissflow/ledger.md.

## Open issues and decisions
- Signed in at https://kfdw-045.kissflow.com/view/home. Development URL shows the orange "Kfdw-045 Development" tag. No apps yet. Trial ends in 7 days (21 December).
- F0.5 passed at 10:26 IST. Create lists App, Process, Board, Portal, Dataset, and Integration. Integration was not clicked.
- F0.5 lines 5 and 6: Rahul confirmed at 10:21 IST on 14 Dec 2026 that he is super admin and can do anything in the instance, including an access key and adding himself to roles.
- F0.8 passed at 10:54 IST. Contract test printed PASS, including the 120 second journal check. Scripts prefer the key in `.env` over a different shell `MOCK_SAP_KEY`.
- F0.4 passed at 10:54 IST. Three SHOULD warnings, none blocking: recorder session (F10.0), xAI key (F9.1), grok CLI optional.
- Mon 13:00 checkpoint was missed. `evidence/F1-results.md` was written at 14:04 IST. All six spikes passed.
