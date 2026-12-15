# Review fixes that did not stick

## Problem

Before a new recording, Close the gate should write Main blocker "None", the chart should use whole numbers, Stock check should display `$.recommendedReason`, and Job status should be read-only for the Deployment Planner.

## What failed

- Close the gate has three Update an item actions. Each Main blocker formula reloads as `""`. Typing `"None"` in the Monaco editor and saving, with the integration switched off, did not change the model. The switch was turned back on and read back on.
- The chart scale type is only Linear or Log. There is no interval, decimal, min or max. The live axis is still 0, 0.2, 0.4, 0.6, 0.8, 1.
- Stock check's JSON path is `$`. Changing it opens a dialog that the four formulas (options summary, suggested option, suggested source, suggested reason) depend on the whole object. The path was left at `$`.
- Deployment Planner set to Read-only on Install Job made every control-room card say the viewer had no access. Restoring Edit brought the cards back. A dataform field has no per-role read-only.

## What worked

- The app root and the Home menu open Which crews can roll?.
- The four card descriptions and the currency format read back on the live page.
- Unchecking the table fields and rechecking them in the requested order persisted. Dragging the column chips did not.
- Workflow branch names persist only after Save & close and then the header Save. The name field is contenteditable. `fill()` does not stick.
- Main blocker list value None is saved.
- IJ-1042 was set to Open, Open, Open, None, Planned and read back. The control room then showed Ready 2, Blocked 5, In progress 3, $198,000.

## How to check

Open the app root as Deployment Planner and wait until "In progress" and "IJ-1042" are both on the page. The four cards should read 2, 5, 3 and $198,000. Reload Close the gate and read the Monaco model, not the chip text. It is still an empty string.
