# Walk the demo

Desktop, full screen, 1920×1080 or larger. Browser zoom 100%. Use the development app, the one with the orange Development tag. Do not click Deploy.

A silent recording of this walk is the rehearsal reference. It runs 4 minutes 47 seconds. On 16 Dec at about 17:10 IST that recording was made on the live development app, so the app is now at the end of the story: IJ-1042 was marked Released and left the list, Ready went to 3 and then back to 2, and the journal shows stock transfer 4900018002 and quality notification 2000018001. Rehearse from the video. The live page will not match the opening numbers.

Close the left app menu so the Ready card is not behind it. The jobs table then shows Job ID, the site, the date, readiness, the blocker, the three gates, and the job value on one screen. Say a number only when you can see it.

The journal is https://install-ready-sap-5124.apps.grok.bot. Reset the journal clears the documents and puts the stock back. It does not change the jobs.

Every name in **Viewing as** can see this page: the four cards, the chart, and the crew table. Click a job row and the Install Job form opens, with Save. That is how you open the record from the home page. Warehouse Lead, Quality Engineer, and Field Supervisor can also start an exception with Report a problem. Operations Manager watches the board.

Do not click **Reset job 1042**. It asks you to confirm, then the page refuses the save, so the row stays as it is.

## Put the data back

1. Set **Viewing as** to Deployment Planner. Open **Which crews can roll?**.
2. You want Ready 2, Blocked 5, In progress 3, and Blocked value $198,000. Job 1042 should be on the list, gates open, main blocker None, install date 12/17/2026. Those are the numbers already on the board.
3. Open the journal. If it already says no documents yet, leave it. If it lists a document, click **Reset the journal** and confirm.

If those four numbers are not what you see, say the numbers on the screen. Do not force the sentence.

## The page you open first

Stay as Deployment Planner.

Say: "This is the page I open first. Two crews can roll. Five jobs are blocked, and that's a hundred and ninety-eight thousand dollars that cannot move. Three exceptions are still open."

If the 1042 row shows 12/17/2026, add: "Job 1042 is due December 17, and its gates are still open." Point at the three Open cells and 86,000 on that row.

Click the IJ-1042 row. The Install Job form opens on top of this page. You should see Job ID IJ-1042, Prairie Fork Gas, North District, 12/17/2026, and the three gates Open. Close the form to come back to the board.

## Receiving

Do not click **Report a problem**. One receiving item is already open. A second click starts a second item.

Set **Viewing as** to Warehouse Lead. You should see the same four cards and the same table. Click the IJ-1042 row if you want to show the job. Close that form.

Open **My items**. Click the title **Readiness Exception from Rahul**. The step is Inspect delivery. The form already has IJ-1042, qty 180, and "180 units arrived with old firmware." Submit it. Nothing to add. If My items is empty, Viewing as is the wrong role.

Say: "The warehouse already checked the batch. 140 good, 180 failed. There's no cost on this form. The warehouse doesn't price the job."

## Quality

Set **Viewing as** to Quality Engineer. My items. Open the title, not the step name. The step is Quality decision.

Choose **Accept good units only**.

Say: "Quality now. We keep the 140. The choice on the form is Accept good units only."

Submit. If Blocker found is empty, leave it. You will say that at the end.

Set **Viewing as** to Deployment Planner. My items. Open the Receiving item on Check and close. Submit. That closes the receiving gate.

## The shortage

Stay as Deployment Planner. Which crews can roll?, **Report a problem**.

Job IJ-1042. Exception type Shortage. Qty affected 180. What happened: "180 units short for the install." Submit.

My items. Open Choose supply option. **Load Data** on the stock check. Wait until the three options are on the form, one per line.

Say: "We're 180 short. SAP lays out three options. Transfer from Omaha, $540, and it makes the date. A substitute is $1,620, and Quality has to approve it. Expedite is $6,200, and it misses the date."

Then: "We take the transfer. $540."

Chosen option Transfer. Source plant OMA1. Cost USD 540. Submit.

My items. Open Check and close. Reload until SAP document shows a number that starts with 49, and SAP status says Posted. Read the digits on that field.

Say: "SAP gives us the document number before we close this. It starts with 49."

Submit.

## The journal

Open the journal. Click **Refresh** if the new row is not there yet.

Find the stock transfer for IJ-1042. If its document number is the same one you just read, say so and point at it. If it is a different number, say: "The transfer for 1042 is in the journal." Do not call two different numbers the same.

## The site

Set **Viewing as** to Deployment Planner. Report a problem. Job IJ-1042. Exception type Site. What happened: "Customer access, the permit and the crew are confirmed." Submit.

Set **Viewing as** to Field Supervisor. My items. Open Confirm site and crew.

Customer confirmed Yes. Permit in hand Yes. Crew qualified Yes.

Say: "Customer, permit, and crew, all yes. Then we submit."

Submit.

Set **Viewing as** to Deployment Planner. My items. Open the Site item on Check and close. Submit.

## Ready, then released

Which crews can roll?, as Deployment Planner. Reload once if the cards are still the old numbers.

Say: "Ready moves from two to three." Only say it when the Ready card shows 3.

Stay on Which crews can roll?. Click the IJ-1042 row. The Install Job form opens. You should see Job value 86,000 and all three gates Closed. Main blocker may still say Parts short. Leave it.

Say: "This job is $86,000. The gates are closed. Only now do we mark it Released."

Set Job status to Released. Save. Wait until the form says it saved.

Which crews can roll?, as Deployment Planner. Close the left menu if it covers the cards.

Say what you can see. Five jobs are still blocked. If the Ready card shows 2, say Ready is back to two. If 1042 is not on the list, say it has left. A released job does not sit on this list.

## What you close on

"One page, instead of chasing people all morning. Receiving, parts and the site go through the same process. SAP still holds the stock. The pick is a plain rule: make the date, don't change the part, then take the lower cost. Next we'd run it for two weeks at one depot."

If you saw them, name the gaps. Closing a gate does not clear the blocker. A problem found on the delivery does not write back. You do not have to mention an expedite unless you ran one.

## Tell it again

The board is already at Ready 2, Blocked 5, In progress 3, and $198,000, and the journal has no documents, until you submit the story above. Reset job 1042 does not put the row back. To tell it again before you have submitted, reload Which crews can roll? as Deployment Planner and read the cards you see.
