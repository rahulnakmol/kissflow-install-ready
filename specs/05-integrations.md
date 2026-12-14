# Integrations

> Requirements only. How to work is in AGENTS.md and PROMPT_build.md. Verified against the instance and Kissflow help on 10 December 2026.

Create these inside the app. Start each name with the number. Kissflow asks for an access key to connect; Rahul creates and enters it.

### INT-1 Open the gate
- **Trigger:** Process, "When a draft item is submitted".
- **Action:** Conditional paths by Exception type, then Dataform "Update an item" on Install Job, matching the item where Job ID = the exception's Job ID. Set the matching gate to `Blocked`. Set Main blocker to `Parts short` for Shortage, `Customer access` for Site, or Blocker found for Receiving (leave it empty if it is not known yet).

### INT-2 Post to SAP
- **Trigger:** Process, "When an item enters this step", step **Check and close**.
- **Action:** Conditional paths, then HTTP POST to `https://<host>/v1/postings`.

| Path | Condition | Body (JSON, fields from the exception item) |
|---|---|---|
| Receiving | Exception type = Receiving | `{"type":"QUALITY_NOTIFICATION","jobId":<Job ID>,"material":<Material>,"qty":<Qty affected>,"toPlant":<Home plant>}` |
| Transfer | Exception type = Shortage and Chosen option = Transfer | `{"type":"STOCK_TRANSFER","jobId":<Job ID>,"material":<Material>,"qty":<Qty affected>,"fromPlant":<Source plant>,"toPlant":<Home plant>}` |
| Expedite | Exception type = Shortage and Chosen option = Expedite | `{"type":"PURCHASE_REQ","jobId":<Job ID>,"material":<Material>,"qty":<Qty affected>,"toPlant":<Home plant>}` |
| No call | Chosen option = Substitute, or Exception type = Site | Update the item: SAP status = `Not needed` |

`qty` is a number, not text. Map the response path `$.sapDocument`.

- **Headers:** `X-API-Key` (the mock key from `kissflow/mock.local.env`), `Content-Type: application/json`, and `Idempotency-Key` = the process item ID followed by `-post`.
- **Next action:** Process "Update an item". Write `sapDocument` to SAP document and `Posted` to SAP status.
- Turn **Auto retry** on. It is safe here because the service returns the same document for a repeated key.

### INT-3 Close the gate
- **Trigger:** Process, "When an item completes its workflow".
- **Action:** Conditional paths by Exception type, then Dataform "Update an item". Set the matching gate to `Closed` and clear Main blocker.

### INT-4 Release the crew
See spec 06 §4.1 (task F8.2).

**Known limit, say it openly:** two open exceptions on the same gate would let the first one close it. The demo has one per gate. In a real build, INT-3 counts the open exceptions first.

**Gate 3:** raise a Shortage on IJ-1042 for 180 units. The gate turns Blocked, the suggestion reads "Transfer from Omaha depot", a document number beginning `49` appears before the planner closes the item, and the gate then turns Closed. Open `https://<host>/` and see the same number in the journal.

