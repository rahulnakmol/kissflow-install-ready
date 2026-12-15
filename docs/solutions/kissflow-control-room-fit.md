# Control room reset and a 1080p table

## Problem

Which crews can roll? needed a reset Rahul can click, and the job row had to show the three gates and the job value at 1920×1080. The default columns are 400px wide, so Gate 1 started past the right edge.

## What failed

- Waiting for a button named OK, Yes, or Confirm. The confirm dialog's button is Ok.
- Posting the column preference without the page's csrf header. The call returns 403, PageIdleTimeOut.

## What worked

- Reset job 1042 sits next to Report a problem. Its click script calls kf.client.showConfirm, then posts the Install Job item PkEi62WiKUZH to Open, Open, Open, None, Planned, and reloads. Clicked as Deployment Planner, the board read Ready 2, Blocked 5, In progress 3, $198,000.
- Dragging a column header saves a user preference. The same body, with the csrf header taken from that request, set the other widths. Install date stays at 220. Job ID through Job value USD then fit, and no header was cut off.

## How to check

Open Which crews can roll? at 1920×1080 as Deployment Planner. The four cards and the 1042 row, including three Open gates and 86,000, are on the screen. Reset job 1042 asks for Ok, then those values are back. The journal is a separate reset.

## Opening the job from the grid

A row click on the crew table does not open a form by itself. The built-in click only does that for a process report. On row click is a JavaScript action.

`getItem` takes `{itemId: id}` and still says "itemId is required" when the id is passed as a string. `_id` is not a free variable in the script. The parameter is `kf.eventParameters._id`. `openForm` takes an object with `_id`.

```javascript
var df = kf.app.getDataform("Install_Job_A00");
df.openForm({_id: kf.eventParameters._id});
```

Click IJ-1042. The dialog title is Install Job from Rahul, and Job ID reads IJ-1042.
