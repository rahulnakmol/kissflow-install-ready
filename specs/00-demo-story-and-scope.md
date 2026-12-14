# Demo story and scope

> Requirements only. How to work is in AGENTS.md and PROMPT_build.md. Verified against the instance and Kissflow help on 10 December 2026.

## 1. What the app proves

One question: **is this installation job ready for a crew?** A job is ready only when three gates are closed.

| Gate | Question | Who closes it |
|---|---|---|
| 1 Receiving | Did the right goods arrive in usable condition? | Warehouse Lead, then Quality Engineer |
| 2 Parts | Is the full quantity secured at the home depot by the install date? | Deployment Planner, with approvals when the choice carries risk or cost |
| 3 Site | Are customer access, permit and crew qualification confirmed? | Field Supervisor |

**The demo story (job IJ-1042).** 320 gas modules are due to be installed. The delivery arrives, but 180 units carry old firmware and fail inspection. That creates a shortage of 180. The app checks the mock SAP stock and compares three options. The planner picks a transfer from Omaha. The site is confirmed. The operations manager releases the crew.

All names and data are fictional. Never enter Itron data or any real customer, employee or supplier name.

## 4. Scope

| Must have | Should have | Leave out |
|---|---|---|
| Install Job and Material dataforms | Crew Release process (fallback in 4.1) | Portal for contractors |
| Readiness Exception process, three branches | Mobile check of the site step | Custom components |
| Live stock check and SAP posting (mock) | Failed-posting demo with auto retry | Real SAP connection |
| Five roles, all held by Rahul's single login | Deployment to production | Any AI feature |
| Control room page | | Barcode scanning |

**Cut line:** if F5 and F6 are not done by Monday 14 December, 21:30 IST, drop every should-have (see the clock in IMPLEMENTATION_PLAN.md).
