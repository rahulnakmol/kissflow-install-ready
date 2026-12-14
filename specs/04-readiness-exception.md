# Readiness Exception process

> Requirements only. How to work is in AGENTS.md and PROMPT_build.md. Verified against the instance and Kissflow help on 10 December 2026.

One process handles all three kinds of problem. That is a design choice: one queue, one audit trail, one set of reports.

### 2.1 Form

**Section A, The problem**

| Field | Type | Notes |
|---|---|---|
| Job | Lookup to Install Job | Display field: Job ID. Autofill (read-only copies) Job ID, Site, Home plant, Install date, Material, Job qty |
| Exception type | Dropdown | Receiving, Shortage, Site |
| Qty affected | Number | Required for Receiving and Shortage |
| What happened | Text area | Required |
| Photo | Image or attachment | Optional |

**Section B, Receiving** (visible when type is Receiving)

| Field | Type | Notes |
|---|---|---|
| Batch | Text | `GM-B7731` in the demo |
| Batch check | Remote lookup, GET | `https://<host>/v1/batches/{Batch}`, header `X-API-Key`. Path `$.summary` (shows "Part accepted: 140 good, 180 failed of 320 …") |
| Quality decision | Dropdown | Accept all, Accept good units only, Reject all |
| Blocker found | Dropdown | Damaged delivery, Wrong firmware, Certificate missing |

**Section C, Parts** (visible when type is Shortage)

| Field | Type | Notes |
|---|---|---|
| Stock check | Remote lookup, GET | `https://<host>/v1/availability?material={Material}&plant={Home plant}&qty={Qty affected}&needBy={Install date}`, header `X-API-Key`. Path `$.recommendedReason` |
| Options compared | Remote lookup, GET (or a formula on Stock check) | Same URL as Stock check. Path `$.optionsSummary`, which lists all three options with cost and whether each meets the date. The video needs $540, $1,620 and $6,200 visible on screen |
| Suggested option | Text, formula | `Stock_check.extractText("$.recommendedOption", 1)` |
| Suggested source | Text, formula | `Stock_check.extractText("$.recommendedSource", 1)` |
| Chosen option | Dropdown | Transfer, Substitute, Expedite |
| Source plant | Dropdown | DSM1, OMA1, PIA1. Required for Transfer |
| Cost USD | Number | Planner enters it from the stock check |
| Why not the suggestion | Text area | Required when `Chosen_option != Suggested_option` (use the field's required-when condition) |

**If spike S1 failed (no remote lookup):** add INT-0, triggered when the draft is submitted: HTTP GET the same availability URL, then write `recommendedOption`, `recommendedSource` and `optionsSummary` into three text fields named `Suggested option`, `Suggested source` and `Options compared`. Stock check and the two formulas are then not created.

**Start form:** Section A, plus Batch, Batch check and Blocker found when Exception type is Receiving, plus Section D when it is Site. Section C is hidden at Start and filled in the step Choose supply option.

The suggestion is a plain rule: meet the install date first, then avoid an engineering change, then take the lowest cost. **It is not AI. Never label it AI.**

**Section D, Site** (visible when type is Site): three Yes/No fields, `Customer confirmed`, `Permit in hand`, `Crew qualified`.

**Section E, SAP record** (read-only for everyone): `SAP document` (text) and `SAP status` (text).

### 2.2 Workflow

```
Start: Planner, Warehouse Lead or Field Supervisor
  |
Parallel branch "Resolve". Each branch is set to "Based on condition".
  |- Exception_type = "Receiving"
  |     Inspect delivery (Warehouse Lead, 4 hours)
  |     Quality decision (Quality Engineer, 4 hours)
  |- Exception_type = "Shortage"
  |     Choose supply option (Deployment Planner, 4 hours)
  |     Engineering approval (Quality Engineer, 8 hours)   only if Chosen_option = "Substitute"
  |     Cost approval (Operations Manager, 4 hours)        only if Chosen_option = "Expedite" && Cost_USD > 2500
  |- Exception_type = "Site"
        Confirm site and crew (Field Supervisor, 8 hours)
  |
Check and close (Deployment Planner, 4 hours)
  |
End
```

No branch may be set to "Always". The item runs down every branch whose condition is true.

**Step types.** Engineering approval and Cost approval are approval steps: Approve continues; Reject returns the item to Choose supply option. Every other step is an input step with a single Submit. Conditions use the condition builder, with all conditions required to match. Each step's assignee is the role named in brackets; if spike S4b failed, assign the step to Rahul by name instead. Deadlines are the hours shown.

### 2.3 Field permissions

Exact matrix. E = editable, R = read-only, H = hidden. "C" is Section C (Parts): Stock check, Options compared, Suggested option, Suggested source, Chosen option, Source plant, Cost USD, Why not the suggestion.

| Step | Section A | Batch, Batch check, Blocker found | Quality decision | Section C | Cost USD | Section D | SAP document, SAP status |
|---|---|---|---|---|---|---|---|
| Start | E | E (Receiving) | H | H | H | E (Site) | H |
| Inspect delivery (Warehouse Lead) | R | E | H | H | H | H | H |
| Quality decision (Quality Engineer) | R | R | E | H | H | H | H |
| Choose supply option (Deployment Planner) | R | H | H | E | E | H | H |
| Engineering approval (Quality Engineer) | R | H | H | R | R | H | H |
| Cost approval (Operations Manager) | R | H | H | R | R | H | H |
| Confirm site and crew (Field Supervisor) | R | H | H | H | H | E | H |
| Check and close (Deployment Planner) | R | R | R | R | R | R | R |

The Warehouse Lead never sees Cost USD or Section C.

**Gate 2:** run one item of each type to the end. Also prove two rules: an expedite of $6,200 stops for the Operations Manager, and a substitute stops for the Quality Engineer.

