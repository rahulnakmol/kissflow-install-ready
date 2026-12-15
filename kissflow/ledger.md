# Kissflow configuration ledger

Record IDs as you create them, so later iterations and the recorder can find things.

| Kind | Label | Kissflow ID or URL | Task |
|---|---|---|---|
| App | ZZ Spike | https://kfdw-045.kissflow.com/view/home/explorer/owned/apps | F1.1 |
| App | Install Ready | https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/explorer/home | F2.1 |
| Roles | five spec roles | https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/role/list | F2.2 |
| Role members | Rahul in all five | https://development-kfdw-045.kissflow.com/view/application/Install_Ready_A00/manage/roles | F2.3 |
| Dataform | Material | https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/form/Material_A00 | F3.1 |
| Field | Material | Material, text, required, not unique | F3.1 |
| Field | Description | Description | F3.1 |
| Field | Approved substitute | Approved_substitute | F3.1 |
| Field | Unit cost USD | Unit_cost_USD, number | F3.1 |
| Dataform | Install Job | https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/form/Install_Job_A00 | F3.2 |
| Field | Job ID | Job_ID, text, required, not unique | F3.2 |
| Field | Site | Site, text, required | F3.2 |
| Field | Region | Region. List: Iowa, Nebraska, Illinois | F3.2 |
| Field | Home plant | Home_plant. List: DSM1, OMA1, PIA1 | F3.2 |
| Field | Job type | Job_type. List: Gas endpoints, Water endpoints, Network routers | F3.2 |
| Field | Install date | Install_date, date, required | F3.2 |
| Field | Material | Material, text, on Install Job | F3.2 |
| Field | Job qty | Job_qty, number, 0 decimals | F3.2 |
| Field | Job value USD | Job_value_USD, number | F3.2 |
| Field | Crew lead | Crew_lead, text | F3.2 |
| Field | Gate 1 Receiving | Gate_1_Receiving. List Gate status: Open, Blocked, Closed. Default Open | F3.3 |
| Field | Gate 2 Parts | Gate_2_Parts. Same list. Default Open | F3.3 |
| Field | Gate 3 Site | Gate_3_Site. Same list. Default Open | F3.3 |
| Field | Main blocker | Main_blocker. Parts short, Damaged delivery, Wrong firmware, Certificate missing, Customer access, Permit pending, Crew not qualified. No default | F3.3 |
| Field | Job status | Job_status. Planned, Released. Default Planned | F3.3 |
| Field | Gates closed | Gates_closed, number formula, sum of the three gates | F3.4 |
| Field | Readiness | Readiness, text formula, spec IF with double-pipe or | F3.4 |
| Page | Admin data | https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/page/Admin_data_A00 | F3.6 |
| Menu | Admin data | Main Navigation item, visible to Admin only | F3.6 |
| Data | Material rows | 4 imported from seed-data/materials.csv | F3.7 |
| Data | Install Job rows | 12 imported from seed-data/install_jobs.csv. Gate 1 counts match. | F3.7 |
| Mock URL | hosted mock | https://install-ready-sap-5124.apps.grok.bot | F4.0 |
| Process | Readiness Exception | https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/process/Readiness_Exception_A00 | F4.1 |
| Field | Job | Untitled_Field, lookup to Install Job. Selected: Job ID, Site, Home plant, Install date, Material, Job qty. No autofill copies. | F4.1 |
| Field | Exception type | Exception_type. Receiving, Shortage, Site. No default. | F4.1 |
| Field | Qty affected | Qty_affected. Required when Exception type is Receiving or Shortage. | F4.1 |
| Field | What happened | What_happened, text area, required | F4.1 |
| Field | Photo | Photo, image, optional | F4.1 |
| Field | SAP document | SAP_document, text, read-only on Start | F4.1 |
| Field | SAP status | SAP_status, text, read-only on Start | F4.1 |
| Field | Job material | Job_material, formula Untitled_Field.Material | F4.2 |
| Field | Job plant | Job_plant, formula Untitled_Field.Home_plant | F4.2 |
| Field | Job date | Job_date, date formula Untitled_Field.Install_date | F4.2 |
| Field | Qty text | Qty_text, formula Qty_affected.toText() | F4.2 |
| Field | Need by text | Need_by_text, formula year-month-day from the install date | F4.2 |
| Section | Parts | Visible when Exception type is Shortage | F4.2 |
| Field | Stock check | Stock_check, remote lookup GET /v1/availability, JSON path $. Header X-API-Key. | F4.2 |
| Field | Options compared | Options_compared, formula Stock_check.extractText("$.optionsSummary", 1) | F4.2 |
| Field | Suggested option | Suggested_option, formula Stock_check.extractText("$.recommendedOption", 1) | F4.2 |
| Field | Suggested source | Suggested_source, formula Stock_check.extractText("$.recommendedSource", 1) | F4.2 |
| Field | Chosen option | Chosen_option. Transfer, Substitute, Expedite. | F4.2 |
| Field | Source plant | Source_plant. DSM1, OMA1, PIA1. Required when Chosen option is Transfer. | F4.2 |
| Field | Cost USD | Cost_USD, number | F4.2 |
| Field | Why not the suggestion | Why_not_the_suggestion. Required when Chosen option is not Suggested option. | F4.2 |
| Field | Suggested reason | Suggested_reason, formula Stock_check.extractText("$.recommendedReason", 1) | F4.2 |
| Page | Home Page form | One Form component opens Readiness Exception | F4.2 |
| Workflow | Resolve | Exception_type = "Shortage". Not Always. | F4.3 |
| Step | Choose supply option | Deployment Planner, 4 hours | F4.3 |
| Step | Engineering approval | Quality Engineer, 8 hours, when Chosen_option = "Substitute". Not an approval step type. | F4.3 |
| Step | Cost approval | Operations Manager, 4 hours, when Expedite and Cost_USD > 2500. Not an approval step type. | F4.3 |
| Step | Check and close | Deployment Planner, 4 hours. After the three branches join. | F4.3 |
| Workflow | Receiving branch | Exception type Receiving. Unnamed branch. | F5.3 |
| Step | Inspect delivery | Warehouse Lead, 4 hours. Warehouse Lead can Initiate. | F5.3 |
| Test | T1 T2 | IJ-1042 Receiving. Document 2000018001. Gate 1 Closed. | F7.1 |
| Test | T3 | IJ-1042 Shortage. Transfer OMA1, $540. Document 4900018002. Gate 2 Closed. Main blocker still Parts short. | F7.2 |
| Reset | IJ-1042 after tests | Gates Open, Main blocker empty, Job status Planned, install date 2026-12-17. Journal empty. Three completed exceptions left in place. | F7.7 |
| Job | IJ-1042 released by hand | Job status Released. Gates still Open. Readiness Released. | F8.3 |
| Step | Quality decision | Quality Engineer, 4 hours. User step, not an approval type. | F5.3 |
| Workflow | Site branch | Exception type Site. | F5.3 |
| Step | Confirm site and crew | Field Supervisor, 8 hours | F5.3 |
| Permission | Step fields | Matrix in spec 04 §2.3. Parts and Cost USD hidden on Inspect delivery. SAP hidden on Start, read-only on Check and close. | F5.5 |
| Connection | Kissflow Dataform | Kissflow Dataform - install-ready-key · ID install-ready-key · https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/connection/list | F4.4 |
| Integration | 1 Open the gate | https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/integration/1_Open_the_gate_A00 · Shortage sets Gate 2 Blocked. Receiving sets Gate 1 Blocked. Site sets Gate 3 Blocked and Main blocker Customer access. Receiving Main blocker is empty. On. | F5.4 |
| Integration | 2 Post to SAP | https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/integration/2_Post_to_SAP_A00 · Transfer and Receiving HTTP write sapDocument and Posted. Expedite HTTP has no document update. Substitute and Site set SAP status Not needed. Auto retry on. | F5.4 |
| Integration | 3 Close the gate | https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/integration/3_Close_the_gate_A00 · Shortage closes Gate 2. Receiving closes Gate 1. Site closes Gate 3. Main blocker is an empty formula on all three updates. A typed "None" did not persist after reload. Switch is On. | F5.4 |
| Connection | Mock SAP none | CustomAuth - Mock SAP none. No authentication. The mock key is only in the X-API-Key header. | F4.5 |
| Connection | Kissflow Dataform #388 | Created with Use my Kissflow account. The gate updates use this account and can see the development Install Job row. | F4.5 |
| App | Install Ready deployed | Deployed to kfdw-045. Integrations 1, 2 and 3 were on in the builder before the last deploy. | F4.6 |
| Page | Which crews can roll? | https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/page/Which_crews_can_roll_A00 | F4.7 |
| Report | Blocked by main blocker | Install Job chart report. Main blocker by count of Job ID. Filter Readiness equals Blocked. | F6.1 |
| Button | Report a problem | Which crews can roll? Opens a new Readiness Exception. Colour #0565FF. | F6.2 |
| Reset | IJ-1042 | Gates Open, Main blocker empty, Job status Planned, install date 2026-12-17. Journal empty. | F4.8 |
| Section | Receiving | Visible when Exception type is Receiving | F5.1 |
| Field | Batch | Batch, text | F5.1 |
| Field | Batch check | Batch_check, remote lookup GET /v1/batches/{Batch}, path $.summary | F5.1 |
| Field | Quality decision | Quality_decision. Accept all, Accept good units only, Reject all. | F5.1 |
| Field | Blocker found | Blocker_found. Damaged delivery, Wrong firmware, Certificate missing. | F5.1 |
| Section | Site | Visible when Exception type is Site | F5.2 |
| Field | Customer confirmed | Customer_confirmed, Yes/No, default No | F5.2 |
| Field | Permit in hand | Permit_in_hand, Yes/No, default No | F5.2 |
| Field | Crew qualified | Crew_qualified, Yes/No, default No | F5.2 |
| Menu | Which crews can roll? | Main Navigation. Roles: Deployment Planner and Operations Manager only. Home navigates here, and this page is the app default. | F4.7 |
| List | Main blocker | Eight values. The eighth is None. | review |
| Workflow | Branch names | Receiving (2 steps), Shortage (3 steps), Site (1 step). Conditions are the matching Exception type. | review |
| Report | Four cards | Ready "All three gates closed". Blocked "At least one gate is open". In progress "An exception is still open". Blocked value "Value of jobs that cannot roll", format Currency. | review |
| Report | Crew readiness table | Column order: Job ID, Site, Install date, Readiness, Main blocker, Gate 1 Receiving, Gate 2 Parts, Gate 3 Site, Job value USD. | review |
| Reset | IJ-1042 before re-record | Gates Open, Main blocker None, Job status Planned, Readiness In progress. Cards Ready 2, Blocked 5, In progress 3, $198,000. Journal empty. | review |
| Connection | Install Ready | install-ready · https://development-kfdw-045.kissflow.com/appbuilder/ZZ_Spike_A00/connection/list | F1.0 |
| Process | Spike lookup | https://development-kfdw-045.kissflow.com/appbuilder/ZZ_Spike_A00/process/Spike_lookup_A00 | F1.2 |
| Field | Stock check | Stock_check | F1.2 |
| Field | Suggested option | Untitled_Field (label Suggested option; ID locked) | F1.2 |
| Integration | Spike post | https://development-kfdw-045.kissflow.com/appbuilder/ZZ_Spike_A00/integration/Spike_post_A00 | F1.3 |
| Connection | Spike HTTP none | no authentication; mock key is in the X-API-Key header | F1.3 |
| Dataform | Spike calc | https://development-kfdw-045.kissflow.com/appbuilder/ZZ_Spike_A00/form/Spike_calc_A00 | F1.4 |
| Field | Source qty | Source_qty | F1.4 |
| Field | Doubled | Doubled, formula Source_qty * 2 | F1.4 |
| Field | Or check | Or_check. IF with a double-pipe or: yes when Source qty is 90 or 10 | F1.6b |
| Page | Home Page | https://development-kfdw-045.kissflow.com/appbuilder/ZZ_Spike_A00/page/Home_Page_A00 | F1.4 |
| Integration | Spike update | https://development-kfdw-045.kissflow.com/appbuilder/ZZ_Spike_A00/integration/Spike_update_A00 | F1.4 |
| App runtime | ZZ Spike production | https://kfdw-045.kissflow.com/view/application/ZZ_Spike_A00 | F1.4 |
| Role | Spike crew | Rahul is the only member | F1.5 |
| Process | Spike steps | https://development-kfdw-045.kissflow.com/appbuilder/ZZ_Spike_A00/process/Spike_steps_A00 | F1.5 |
| Step | Close | assigned to role Spike crew | F1.5 |
| Field | Crew note | Crew_note, hidden on Start, editable on Close | F1.6 |
