# Data and roles

> Requirements only. How to work is in AGENTS.md and PROMPT_build.md. Verified against the instance and Kissflow help on 10 December 2026.

### 1.1 App and roles

Create the app: **+ Create > App** (choose "Create from scratch"), name `Install Ready`, description `Checks that parts, paperwork and sites are ready before a crew leaves the depot`. Then **Manage > Edit app**.

| Role | Install Job | Readiness Exception | Crew Release | Sees the control room |
|---|---|---|---|---|
| Deployment Planner | Edit | Start, act | Start | Yes |
| Warehouse Lead | Read | Start, act | No access | No |
| Quality Engineer | Read | Act | No access | No |
| Field Supervisor | Read | Start, act | Read | No |
| Operations Manager | Read | Act | Act | Yes |

Keep the built-in Admin role for Rahul. **Single-login demo:** the sandbox has one login (Rahul, Google sign-in), so no test users are created. Rahul is added to all five roles and plays each in turn. Role and field permissions are still configured as specified and are shown through their settings screens.

### 1.2 Dataform: Material

Text fields `Material` (required, unique), `Description`, `Approved substitute`. Number field `Unit cost USD`. Read-only for every role except Admin, because SAP owns this data.

### 1.3 Dataform: Install Job

| Field | Type | Notes |
|---|---|---|
| Job ID | Text | Required, unique |
| Site | Text | Required |
| Region | Dropdown | Iowa, Nebraska, Illinois |
| Home plant | Dropdown | DSM1, OMA1, PIA1 |
| Job type | Dropdown | Gas endpoints, Water endpoints, Network routers |
| Install date | Date | Required |
| Material | Text | Same values as the Material form |
| Job qty | Number | Whole number |
| Job value USD | Number | |
| Crew lead | Text | |
| Gate 1 Receiving | Dropdown | Open, Blocked, Closed. Default Open |
| Gate 2 Parts | Dropdown | Open, Blocked, Closed. Default Open |
| Gate 3 Site | Dropdown | Open, Blocked, Closed. Default Open |
| Main blocker | Dropdown | Parts short, Damaged delivery, Wrong firmware, Certificate missing, Customer access, Permit pending, Crew not qualified |
| Job status | Dropdown | Planned, Released. Default Planned |
| Gates closed | Number, formula | See below |
| Readiness | Text, formula | See below |

Field IDs depend on how Kissflow names them. Check each ID before you paste these.

```
Gates_closed:
IF(Gate_1_Receiving = "Closed", 1, 0) + IF(Gate_2_Parts = "Closed", 1, 0) + IF(Gate_3_Site = "Closed", 1, 0)

Readiness:
IF(Job_status = "Released", "Released",
  IF(Gates_closed = 3, "Ready",
    IF(Gate_1_Receiving = "Blocked" || Gate_2_Parts = "Blocked" || Gate_3_Site = "Blocked", "Blocked", "In progress")))

Readiness, fallback if spike S6 shows || is not accepted:
IF(Job_status="Released","Released",IF(Gates_closed=3,"Ready",IF(Gate_1_Receiving="Blocked","Blocked",IF(Gate_2_Parts="Blocked","Blocked",IF(Gate_3_Site="Blocked","Blocked","In progress")))))
```

Nobody types into the three gates or Job status. Make them read-only for every role except Admin. Only integrations change them.

### 1.4 Load the data

Create a page `Admin data`, visible to Admin only. Add both dataforms with the **All items** view and turn on **Import**. Import `seed-data/materials.csv`, then `seed-data/install_jobs.csv`. Skip the formula fields when you match columns.

**Gate 1:** 12 jobs load. Readiness shows **5 Blocked, 3 In progress, 2 Ready, 2 Released**. Blocked jobs total **$198,000**.

