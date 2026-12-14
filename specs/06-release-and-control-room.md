# Crew release and control room

> Requirements only. How to work is in AGENTS.md and PROMPT_build.md. Verified against the instance and Kissflow help on 10 December 2026.

### 4.1 Crew Release process (should have)
- **Form:** Job lookup (display Job ID) filtered to Readiness = `Ready`; autofilled Site, Install date, Material, Job qty, Home plant, Job value USD; `Release note` (text area, required); `SAP document` (text, read-only).
- **Steps:** Start (Planner). `Approve release` (Operations Manager, approval step), only when `Job_value_USD >= 50000`. `Confirm crew briefed` (Planner, input step).
- **INT-4a:** when the item enters `Confirm crew briefed`, POST `/v1/postings` with body `{"type":"GOODS_ISSUE","jobId":<Job ID>,"material":<Material>,"qty":<Job qty>,"fromPlant":<Home plant>}`, headers as INT-2, `Idempotency-Key` = item ID + `-release`. Write `$.sapDocument` to SAP document.
- **INT-4b:** when the workflow completes, set Job status to `Released`.

**Fallback:** skip this process. The Admin role changes Job status to Released, and Rahul says so in the demo.

### 4.2 Control room page
For Deployment Planner and Operations Manager. Keep it to one screen.

1. Title: `Which crews can roll?`
2. Four number cards from Install Job: count where Readiness = `Ready`; count where Readiness = `Blocked`; count where Readiness = `In progress`; sum of Job value USD where Readiness = `Blocked` (label `Blocked value`, US dollars).
3. Bar chart: X axis Main blocker, Y axis count of jobs, filter Readiness = `Blocked`.
4. Table (dataform view): filter Job status ≠ `Released`, sort Install date ascending. Columns in order: Job ID, Site, Install date, Gate 1 Receiving, Gate 2 Parts, Gate 3 Site, Readiness, Main blocker, Job value USD.
5. Two buttons: `Report a problem`, `Release a crew`.

Use dataform reports and views, not Analytics, so figures update during the demo. Use the standard theme colour `#0565FF`.

**Gate 4:** run the whole IJ-1042 story once. The Ready count goes up when the third gate closes, then down when the crew is released.

