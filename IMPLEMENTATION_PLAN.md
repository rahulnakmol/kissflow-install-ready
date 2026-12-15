# Implementation plan: Install Ready on Kissflow

One task per loop iteration. The orchestrator (`PROMPT_orchestrate.md`) hands each task to the `task-builder` subagent and ticks it only after the `verifier` subagent passes it. Repo: `github.com/rahulnakmol/kissflow-install-ready`. **Cloud agent:** do F0.7 and F0.8 before F1. **F10 runs on Rahul's laptop** (KICKOFF.md).

**[HUMAN] tasks are Rahul's.** The agent writes `BLOCKED.md`, tells Rahul in one short message what to do, and waits. When Rahul replies "done", the agent checks the result, saves the evidence, deletes `BLOCKED.md`, ticks the task, commits and carries on.

**Build a vertical slice first.** Slice 1 makes the Shortage path work end to end: job data, a Shortage exception, a live stock check, an SAP posting, the gate closing and the control room cards. Receiving, Site, permissions and polish come after it. If time runs out, a working slice is still a demo; three half-built branches are not.

## Clock (IST) and checkpoints

Re-planned for a start on Monday 14 December, about 10:00. **Rahul confirms these times at kickoff.** Checkpoints dated before the agent's first commit are void.

| When (IST) | What must be true | If it is not |
|---|---|---|
| Mon 11:30 | F0 done: setup, hosted mock passing `test:remote`, Rahul signed in, access gate green | Fix setup before any Kissflow work. Hosting not done: use Rahul's laptop tunnel (F0.8) |
| Mon 13:00 | F1 spikes reported (`evidence/F1-results.md`) | Choose the spec fallbacks and continue |
| Mon 15:30 | F2–F3 done (Gate 1 passes) | Rahul helps with any step that keeps failing |
| **Mon 19:00** | Slice 1 green: F4.6 passes | Stop agent work in Kissflow. Rahul finishes Slice 1 by hand; the agent moves to F9 |
| Mon 21:30 cut line | F5 and F6 done | Mark F7.3–F7.6 and F8 `[-]` and record the Shortage story only |
| **Tue 01:00** | Stop the loop and sleep. Never leave it running unattended overnight | — |
| Tue 07:00 | F10 recording starts on the laptop with whatever passed | Fall back to a manual screen recording (README) |
| Tue 10:00 | Pre-read and video sent, after Rahul approves both | Tell Nisha the demo will be live only |

**Skipping a task.** Mark it `- [-]` with the reason on the same line. A skipped task counts as done for `Needs`. Conditional tasks that do not apply are skipped the same way.

---

## F0 Setup and access preflight (the kickoff prompt does all of this)

No Kissflow building starts until F0.6 passes. Hosting the mock (F0.7–F0.8) runs alongside the build.

- [x] **F0.1** Run `npm run setup`. · Verify: `PASS setup`. · Evidence: `evidence/F0.1-setup.txt`
- [-] **F0.2** Local agent only: run `npm run mock:up`. · Verify: `PASS mock SAP is ready for Kissflow` and a URL in `kissflow/urls.env`. · Evidence: `evidence/F0.2-mock-up.txt`. cloud: hosted mock in F0.7
- [x] **F0.3** Open the developer sandbox in the browser and ask Rahul to sign in with Google. Wait for "signed in". · Evidence: `evidence/F0.3-signed-in.png`
- [x] **F0.4** Run `npm run preflight`. It checks the tools, keys and services in the table below and writes `evidence/F0.4-preflight.md`. · Verify: no MUST failures. Report every warning to Rahul in one message with its fix.
- [x] **F0.5** Kissflow access check, **read-only** (never click Create, Save, Delete or Deploy). Record each result in `evidence/F0.5-kissflow-access.md`, with a screenshot per line:
    1. The developer sandbox and production URL both open signed in as Rahul, with no sign-in page.
    2. Apps shows a control to create an app (do not click it).
    3. The builder for any existing app or template opens, or the account has none yet.
    4. The integrations or connectors area is visible.
    5. Ask Rahul to confirm he can create a Kissflow access key (needed in F1.0). Do not open his profile or the account administration.
    6. Ask Rahul to confirm he is an account admin, so he can add himself to app roles. Do not open the account administration.
    7. The trial banner or account page shows the days remaining (expected end: 21 December).
    8. In the Kissflow home page search box, type `Install` and take a screenshot showing the text in the box. Then clear it.
    9. Whether each browser action asked Rahul for approval. If it did, tell him how to allow browser actions (KICKOFF.md).
- [x] **F0.6** **Access gate.** Write `evidence/F0-access-report.md`: one table of every F0.4 and F0.5 result, the fixes still needed and who owns each. If any MUST item or any F0.5 line 1–6 fails, or Rahul has not confirmed lines 5–6, write `BLOCKED.md` with the exact fixes and wait. When everything required passes, create `RALPH_ACTIVE` and commit `F0.6: access verified`.
- [x] **F0.7** Host the mock on Grok Build Apps from `mock-sap/` only (HOSTING.md). A cloud agent does it itself; Rahul enters `MOCK_SAP_KEY` and approves the Public publish. Then write `MOCK_SAP_URL=<live URL>` to `kissflow/urls.env` and commit. Running locally, ask Rahul to start a cloud agent with the brief, and continue on the tunnel meanwhile. · Evidence: `evidence/F0.7-app.txt` (the live URL and the publish result)
- [x] **F0.8** When Rahul gives the URL: write it to `kissflow/urls.env`, then `npm run mock:up` (it switches to the hosted URL) and `npm run test:remote -- --persist 120`. · Needs: F0.7 · Verify: `PASS hosted mock matches the contract`. If it cannot pass by Monday 11:30: local agent, keep the tunnel; cloud agent, write `BLOCKED.md` asking Rahul to run `npm run mock:up` on his laptop with the same key and paste the trycloudflare URL. · Evidence: `evidence/F0.8-test-remote.txt`

**What preflight checks.** MUST: Node 20+, git, Playwright and Chromium, the mock unit tests, no secrets in git, `.cursorignore`, the mock reachable over HTTPS with the demo date logic, both Kissflow URLs reachable, and today's date before the 17 December install date. SHOULD, needed later: ffmpeg, Google Chrome, the saved recorder session, a working xAI key for voice, GitHub CLI sign-in, cloudflared, the grok CLI, 5 GB of disk space, and the Mac staying awake.

## F1 Spike tests (prove the risky parts first)

- [x] **F1.0** [HUMAN] Kissflow access key. The agent opens the integration connection screen in `ZZ Spike` (after F1.1) and stops. Rahul takes over (cloud: the desktop), creates the access key, enters it, and names the connection `Install Ready`. The agent never sees or types the key. · Needs: F1.1 · Verify: the connection is listed and no key is visible. · Evidence: `evidence/F1.0-connection.png`
- [x] **F1.1** Create a scratch app `ZZ Spike` from scratch. · Needs: F0.6 · Spec: 02 §0.2 · Verify: app listed. · Evidence: `evidence/F1.1-spike-app.png`
- [x] **F1.2** S1: a Remote lookup field calling `/v1/availability` (the agent types the mock key from `kissflow/mock.local.env` into the `X-API-Key` header), plus a formula `Stock_check.extractText("$.recommendedOption", 1)`. · Needs: F1.1 · Verify: Test API returns 200; path finder shows `optionsSummary`; the formula shows `Transfer`. · Evidence: `evidence/F1.2-remote-lookup.png`
- [x] **F1.3** S2: an integration HTTP POST to `/v1/postings` with headers `X-API-Key` and `Idempotency-Key`. · Needs: F1.0 · Verify: 201, `sapDocument` mappable; then `npm run verify:sap -- reset`. · Evidence: `evidence/F1.3-http-post.png`
- [x] **F1.4** S3: a formula recalculates after an integration updates the record. · Needs: F1.3 · Evidence: `evidence/F1.4-formula.png`
- [x] **F1.5** S4: add Rahul to a spike role, assign a step to that role, and check that the person who started the item can also complete that step from My Tasks (one login plays every role). If Kissflow blocks this, note it in `BLOCKED.md` at once: the whole demo depends on it. · Needs: F1.1 · Evidence: `evidence/F1.5-same-user-steps.png`
- [x] **F1.6** S5: step-level field permissions hide a field on one step and show it on the next, for the same user. · Needs: F1.5 · Evidence: `evidence/F1.6-step-fields.png`
- [x] **F1.6b** S6: a formula field accepts `||` inside `IF()` (spec 03 §1.3). If not, note it: F3.4 then uses the nested fallback formula. · Needs: F1.1 · Evidence: `evidence/F1.6b-formula-or.png`
- [x] **F1.7** Write `evidence/F1-results.md` (each spike, pass or fail, fallback chosen), then write `BLOCKED.md` asking Rahul to review. · Needs: F1.0–F1.6b

## F2 App and roles

- [x] **F2.1** Create app `Install Ready` (spec 03 §1.1) and open the builder. · Needs: F1.7 · Evidence: `evidence/F2.1-app.png`
- [x] **F2.2** Create the five roles, names only, exactly as in spec 03 §1.1. Each role's permissions are applied later, when the form or page exists (F3.5, F4.3, F4.7, F8.1). · Needs: F2.1 · Evidence: `evidence/F2.2-roles.png`
- [x] **F2.3** Add Rahul to all five roles. Do not create or invite any user. · Needs: F2.2 · Evidence: `evidence/F2.3-members.png`

## F3 Dataforms and data

- [x] **F3.1** Material dataform, read-only except Admin. Unique has no control; Rahul accepted that on 14 Dec. · Spec: 03 §1.2 · Needs: F2.1 · Verify: every field in the spec table matches after reload · Evidence: `evidence/F3.1-material.png`
- [x] **F3.2** Install Job dataform, first half: Job ID to Crew lead (10 fields). Record field IDs in `kissflow/ledger.md`. · Spec: 03 §1.3 · Needs: F2.1 · Verify: the 10 rows of the spec table match after reload · Evidence: `evidence/F3.2-install-job-a.png`
- [x] **F3.3** Install Job, second half: three gates, Main blocker, Job status, with their dropdown values and defaults. · Spec: 03 §1.3 · Needs: F3.2 · Verify: values and defaults match after reload · Evidence: `evidence/F3.3-install-job-b.png`
- [x] **F3.4** Formula fields `Gates closed` and `Readiness`, using the ledger IDs (use the nested fallback if F1.6b found `||` invalid). · Spec: 03 §1.3 · Needs: F3.3, F1.6b · Verify: no formula error. · Evidence: `evidence/F3.4-formulas.png`
- [x] **F3.5** Install Job and Material permissions per spec 03 §1.1. Form access matches the role table. Gates and Job status have no per-role read-only; Rahul accepted that on 14 Dec. · Needs: F3.3, F2.2 · Evidence: `evidence/F3.5-permissions.png`
- [x] **F3.6** `Admin data` page with both All items views and Import switched on. The menu item is Admin only, because a page has no role radio. · Spec: 03 §1.4 · Needs: F3.4 · Evidence: `evidence/F3.6-admin-page.png`
- [x] **F3.7** Imported both CSVs from Run, not Deploy. Gate 1: 12 jobs; 5 Blocked, 3 In progress, 2 Ready, 2 Released; Blocked total $198,000. · Needs: F3.6 · Evidence: `evidence/F3.7-gate1.png`

## F4 Slice 1: the Shortage path end to end

- [x] **F4.0** `npm run check:mock` passed. Mock URL for good: https://install-ready-sap-5124.apps.grok.bot · Needs: F3.7 · Evidence: `evidence/F4.0-check-mock.txt`
- [x] **F4.1** Exception form sections A and E. The lookup has no autofill copies. Job carries Job ID, Site, Home plant, Install date, Material and Job qty as selected lookup fields. SAP fields are read-only on Start. · Needs: F4.0 · Spec: 04 §2.1 · Evidence: `evidence/F4.1-sections-ae.png`
- [x] **F4.2** Section Parts. Stock check uses helper text fields because the URL picker cannot see the lookup. Preview for IJ-1042, qty 180, shows Transfer from Omaha depot and the three costs. · Needs: F4.1, F1.2 · Evidence: `evidence/F4.2-reason.png`
- [x] **F4.3** Shortage workflow. The palette has no approval step type, so Engineering approval and Cost approval are conditional user steps. Reject does not return to Choose supply option. The empty branch is conditioned on Receiving, not Always. · Needs: F4.2, F2.2 · Spec: 04 §2.2 · Evidence: `evidence/F4.3-workflow-shortage.png`
- [x] **F4.4** Kissflow Dataform connection in this app, ID `install-ready-key`. The name is `Kissflow Dataform - install-ready-key`. No key is visible. · Needs: F1.0 · Evidence: `evidence/F4.4-connection.png`
- [x] **F4.5** Shortage integrations are on. Open sets Gate 2 Blocked and Parts short. Post writes document 4900018001. Close sets Gate 2 Closed. The empty Main blocker value was not sent, so it was cleared by hand after the test. · Needs: F4.3, F4.4 · Evidence: `evidence/F4.5-open-gate.png`
- [x] **F4.6** Slice 1 passed. IJ-1042 shortage shows the Omaha sentence, posts 4900018001, and Gate 2 closes. `verify:sap -- T3` passed. · Needs: F4.5 · Evidence: `evidence/F4.6-slice1.png`
- [x] **F4.7** Control room page `Which crews can roll?`. Cards read Ready 2, Blocked 5, In progress 3, Blocked value 198,000. The table hides Released jobs. The menu is Deployment Planner and Operations Manager only. · Spec: 06 §4.2 · Needs: F3.7 · Evidence: `evidence/F4.7-control-room.png`
- [x] **F4.8** Reset. IJ-1042 gates are Open, Main blocker is empty, no open exception, and the SAP journal is empty. Control room still reads Ready 2, Blocked 5, In progress 3, $198,000. · Needs: F4.6 · Evidence: `evidence/F4.8-reset.png`

## F5 Receiving and Site branches

- [x] **F5.1** Section Receiving. Batch check with GM-B7731 shows "Part accepted: 140 good, 180 failed of 320". · Needs: F4.8 · Spec: 04 §2.1 · Evidence: `evidence/F5.1-section-b.png`
- [x] **F5.2** Section Site. Customer confirmed, Permit in hand and Crew qualified are Yes/No and default to No, because the field cannot be empty. Visible when Exception type is Site. · Needs: F4.8 · Spec: 04 §2.1 · Evidence: `evidence/F5.2-section-d.png`
- [x] **F5.3** Receiving and Site branches. Inspect delivery is Warehouse Lead, 4 hours. Quality decision is Quality Engineer, 4 hours. Confirm site and crew is Field Supervisor, 8 hours. No branch is Always. Check and close sits after the join. · Needs: F5.1, F5.2 · Evidence: `evidence/F5.3-workflow-all.png`
- [x] **F5.4** Receiving and Site paths on the three integrations. Open sets Gate 1 or Gate 3 Blocked. Post sends a quality notification, or sets SAP status to Not needed for a substitute or a site check. Close sets the matching gate to Closed. Receiving leaves Main blocker empty because the trigger does not list Blocker found yet. · Needs: F5.3 · Evidence: `evidence/F5.4-integrations.png`
- [x] **F5.5** Field permissions match spec 04 §2.3. Parts and Cost USD are hidden from the Warehouse Lead. SAP is hidden on Start and read-only on Check and close. · Needs: F5.3 · Evidence: `evidence/F5.5-field-perms.png`

## F6 Control room completion

- [x] **F6.1** Bar chart of blocked jobs by Main blocker. Five bars, each count 1: Certificate missing, Customer access, Damaged delivery, Parts short, Permit pending. · Spec: 06 §4.2 · Needs: F4.7 · Evidence: `evidence/F6.1-chart.png`
- [x] **F6.2** Button `Report a problem` opens a new Readiness Exception. The draft was discarded. Release a crew is not on the page. · Spec: 06 §4.2 · Needs: F4.7 · Evidence: `evidence/F6.2-buttons.png`

## F7 Acceptance tests (spec 07)

- [x] **F7.1** T1 and T2 on IJ-1042. Batch check showed Part accepted, Gate 1 went Blocked, then document 2000018001 and Gate 1 Closed. `verify:sap -- T2` passed. The post ran only after the trigger was pointed at Check and close again. · Needs: F5.5, F6.2 · Evidence: `evidence/F7.1-T1-T2.png`
- [x] **F7.2** T3 on IJ-1042. Transfer from OMA1 at $540, no cost approval, document 4900018002, Gate 2 Closed. `verify:sap -- T3` and `verify:sap -- T10` passed. Kissflow will not rerun a successful integration, so T10 was not clicked. The journal has one transfer. · Needs: F7.1 · Evidence: `evidence/F7.2-T3-T10.png`
- [-] **F7.3** Skipped at the Mon 21:30 cut line. Shortage story only. · Needs: F7.2 · Evidence: `evidence/F7.3-T4-T5.png`
- [-] **F7.4** Skipped at the Mon 21:30 cut line. Shortage story only. · Needs: F7.3 · Evidence: `evidence/F7.4-T6.png`
- [-] **F7.5** Skipped at the Mon 21:30 cut line. Shortage story only. · Needs: F7.4 · Evidence: `evidence/F7.5-T7-T9.png`
- [-] **F7.6** Skipped at the Mon 21:30 cut line. Shortage story only. · Needs: F7.5 · Evidence: `evidence/F7.6-T11.png`
- [x] **F7.7** Review of F1–F7, then reset. Control room reads Ready 2, Blocked 5, In progress 3, $198,000. The journal is empty. · Needs: F7.6 · Evidence: `evidence/F7.7-verifier.md`
- [-] **F7.8** Recorded finding. Close the gate does not clear Main blocker, because an empty value is not sent. · Needs: F7.7
- [-] **F7.9** Recorded finding. Open the gate does not write Blocker found on Receiving. The trigger does not list that field. · Needs: F7.7
- [-] **F7.10** Recorded finding. The Expedite path does not write the SAP document onto the item. · Needs: F7.7
- [-] **F7.11** Recorded finding. A successful integration run cannot be rerun, so T10 was not clicked. · Needs: F7.7

## F8 Crew release (should have; skip after the cut line)

- [-] **F8.1** Skipped at the Mon 21:30 cut line. Shortage story only. Admin sets Job status to Released by hand. · Spec: 06 §4.1 · Needs: F7.7 · Evidence: `evidence/F8.1-process.png`
- [-] **F8.2** Skipped at the Mon 21:30 cut line because F8.1 is skipped. · Needs: F8.1 · Evidence: `evidence/F8.2-T8.png`
- [x] **F8.3** IJ-1042 Job status is Released by hand. Both narrations were rendered with `--fallback-release`. Each is 13 scenes and 3.0 minutes. The release line says an administrator sets the release. · Evidence: `evidence/F8.3-released.png`

## F9 Narration and voice (the agent can do this in parallel from Sunday)

- [x] **F9.1** Voice is `rex`: confident and clear, not a British accent. The intro still says the narration uses an AI voice. The key stays out of the repo. · Evidence: `evidence/F9.1-voice.txt`
- [x] **F9.2** Narration matches the built app. The release line says an administrator sets it. The control room line says released jobs are left off the list. `lint:claims` passed. · Evidence: `evidence/F9.2-claims.txt`
- [x] **F9.3** `npm run tts -- client` and `npm run tts -- interviewer`. · Verify: one mp3 per scene; total 3 to 4 minutes. · Evidence: `evidence/F9.3-durations.txt`

## F10 Recording and assembly

- [ ] **F10.0** [HUMAN] Run `npm run login`, sign in with Google in the Chrome window, press Enter. The recorder uses this saved session (the agent's browser session cannot be exported). · Verify: `npm run login -- --check`. · Evidence: `evidence/F10.0-session.txt`
- [ ] **F10.1** Fill the on-camera `run()` steps in `video/actions.mjs` for scenes up to `sap-document`. Keep each `run()` no longer than its narration plus 3 seconds. · Needs: F4.6 (Slice 1), F10.0 · Verify: `npm run record -- --dry --only <scene>` for each. · Evidence: `evidence/F10.1-dry.txt`
- [ ] **F10.2** Fill the remaining `run()` steps and every `offCamera` step (`video/scenes.json`). · Needs: F10.1 · Verify: `npm run record -- --dry` passes. · Evidence: `evidence/F10.2-dry.txt`
- [ ] **F10.3** Reset, then `npm run record`. · Needs: F10.2, F9.3 · Verify: one clip per scene in `video/raw/`. · Evidence: `evidence/F10.3-clips.txt`
- [ ] **F10.4** `npm run assemble -- client` and `-- interviewer`. · Verify: both mp4 files are 1920×1080 with audio (ffprobe). · Evidence: `evidence/F10.4-ffprobe.txt`
- [ ] **F10.5** Review both videos against `video/REVIEW_CHECKLIST.md`; re-record any scene that fails. · Evidence: `evidence/F10.5-review.md`
- [ ] **F10.6** [HUMAN] Watch both videos end to end and approve before anything is sent.

## F11 Deploy to production (should have)

- [ ] **F11.1** [HUMAN] Decide by Monday 21:30: deploy, or demo from development (spec 07). The default is development.

## F12 Tuesday

- [ ] **F12.1** `npm run verify:all` passes. · Evidence: `evidence/F12.1-verify-all.txt`
- [ ] **F12.2** Reset. Open `$MOCK_SAP_URL/health` two minutes before the session.
- [ ] **F12.3** [HUMAN] Rehearse the live story three times without help.

---

## Reset (used by F4.8, F7.7, F10.3, F12.2)

1. `npm run verify:sap -- reset`.
2. Withdraw any open Readiness Exception or Crew Release on IJ-1042 and IJ-1043.
3. As Admin, edit IJ-1042: Gate 1 Receiving, Gate 2 Parts and Gate 3 Site all `Open`, Main blocker empty, Job status `Planned`, Install date 2026-12-17. Re-import `install_jobs.csv` only if other jobs changed (import method as in F3.7).
4. Check the control room shows Ready 2, Blocked 5, In progress 3, $198,000.
