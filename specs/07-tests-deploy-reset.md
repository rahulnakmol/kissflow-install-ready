# Tests, deployment and reset

> Requirements only. How to work is in AGENTS.md and PROMPT_build.md. Verified against the instance and Kissflow help on 10 December 2026.

| # | Test | Expected |
|---|---|---|
| T1 | Acting as Warehouse Lead, report Receiving on IJ-1042, batch GM-B7731, qty 180 | Batch check shows "Part accepted"; Gate 1 Blocked |
| T2 | Quality Engineer selects "Accept good units only", planner closes | Document starting `20`; Gate 1 Closed |
| T3 | Shortage 180, Transfer from OMA1, $540 | No cost approval; document starting `49`; Gate 2 Closed |
| T4 | Reset the mock only. On IJ-1043, qty 180, Expedite with Cost USD 6200 | Stops at Operations Manager |
| T5 | On IJ-1043, qty 180, Substitute | Stops at Quality Engineer |
| T6 | Choose an option that differs from the suggestion with no reason | The form will not submit |
| T7 | Site checks on IJ-1042, all Yes | Gate 3 Closed; Readiness = Ready |
| T8 | Release IJ-1042, value $86,000 | Operations Manager approves; document starting `50`; Released |
| T9 | Open the role permissions and the Inspect delivery step form (single login) | Warehouse Lead: no control room page, no Cost USD on its steps |
| T10 | Rerun the same posting from Run history | Same SAP document; the journal has no second row |
| T11 | On IJ-1043: add `?simulate=503` to the INT-2 URL, raise Shortage 180, choose Transfer from OMA1, $540, run to Check and close. Then remove `?simulate=503`, withdraw the item and reset the mock | The run shows retries, and the item waits with no SAP document |

Deploy only after all must-have tests pass and Rahul agrees. Then turn on and reconnect every integration, set auto retry again, add role members, reimport the CSV files and repeat T1, T3, T7 and T8. **If production is not clean by Monday 14 December, 21:30 IST, demo from development (the default).** Nobody will mark that down, and Rahul can explain why.

**Reset before every rehearsal:** follow "Reset" at the end of IMPLEMENTATION_PLAN.md.

If the demo date moves, set IJ-1042's Install date to two days after the demo. That keeps Transfer in time and Expedite too late.

## 6. Done means

- Every must-have test passes, with a screenshot of each in the build log.
- Rahul has run the story three times without help.
- No real names, secrets or scratch items are visible. `ZZ Spike` is archived, with Rahul's approval.
