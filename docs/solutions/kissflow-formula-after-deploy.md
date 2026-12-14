# Kissflow formula after an integration update

## Problem

Spike S3 needs a dataform formula to change when an integration updates the source field, and the new value must show in the list without opening the row.

## What failed

Clicking Views > Table does not add it. The table has to be dragged onto the Home page. Before ZZ Spike was deployed, the Install Ready connection's dataform picker said "No item found" for Spike calc. Development rows do not appear in that connector.

## What worked

Drag Views > Table onto the Home page and choose Spike calc. Deploy ZZ Spike. The picker then lists "Spike calc - ZZ Spike" and the update runs against production. An Update an item test set Source qty to 90. The production All items list showed Doubled 180. The formula stayed `Source_qty * 2`.

## How to check

Open `https://kfdw-045.kissflow.com/view/application/ZZ_Spike_A00` and read the list. Do not open the row. Source qty is 90 and Doubled is 180. In the development form builder, Doubled is still `Source_qty * 2`.
