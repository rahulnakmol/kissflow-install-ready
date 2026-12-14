# Remote lookup parameters cannot see a lookup column

## Problem
Stock check must call the mock with the job's material, plant, quantity and install date. The URL field picker does not list the Job lookup or number and date fields.

## What failed
concatenate of a number or a date stays empty at runtime. A remote lookup path of $.recommendedReason turns the field into text, and extractText is then rejected.

## What worked
Formula copies: Untitled_Field.Material, Untitled_Field.Home_plant, and Untitled_Field.Install_date on a Date field. Qty text is Qty_affected.toText(). Need by text is Untitled_Field.Install_date.toText("yyyy") & "-" & Untitled_Field.Install_date.toText("mm") & "-" & Untitled_Field.Install_date.toText("dd"). The URL uses those text fields. Stock check keeps the JSON with path $. Suggested reason is Stock_check.extractText("$.recommendedReason", 1). On IJ-1042 with qty 180 the form shows Transfer, OMA1, the three costs, and "Transfer from Omaha depot: arrives 2026-12-15, meets the 2026-12-17 install date, costs $540."

## How to check
Run the app, start a Readiness Exception, choose Shortage, IJ-1042 and qty 180, then Load data. Do not submit.
