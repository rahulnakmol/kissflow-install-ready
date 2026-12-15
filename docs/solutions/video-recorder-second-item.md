# Recorder dry run leaves a second Choose supply item

## Problem

`npm run record -- --dry` must walk every scene once. A second Shortage item on Choose supply option makes the decide step look like it failed, and the stock check can then say there is no shortage.

## What failed

After Submit, the recorder clicked a page-level OK. That started a second copy of the same Shortage. The first copy was submitted as Transfer and posted document 4900018002. The second stayed on Choose supply option, so the decide check threw "Choose supply option is still open" and the SAP document scene never saw a 49 number within 30 seconds. A reset done while a Check and close post was still in flight put stock back, and the next availability call returned "No shortage."

## What worked

Confirm only a Yes, OK, or Confirm button inside the visible dialog. Empty Assigned to me, wait until the journal shows the posting, then `npm run verify:sap -- reset`, confirm DSM1 onHand 0 and shortBy 180, and start the dry immediately. The SAP document step reloads Check and close until the form text contains a 49 document. Hover calls use a 3 second timeout.

## How to check

`RECORD_HEADLESS=1 npm run record -- --dry` prints `PASS all scenes`. Assigned to me for Deployment Planner is empty before the run, and availability for GM-500G at DSM1 qty 180 recommends Transfer.
