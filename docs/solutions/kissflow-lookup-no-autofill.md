# Kissflow lookup has no autofill copies

## Problem
The Readiness Exception Job field should copy Job ID, Site, Home plant, Install date, Material and Job qty into read-only fields.

## What failed
The lookup settings have no Autofill control. A new lookup from the palette has the same settings. Read-only is not a field setting. It is a step permission.

## What worked
Select those six fields on the lookup under "Select fields to use in this lookup". The lookup is still labeled Job. Its field ID is Untitled_Field. The "Downtown" rows in the lookup preview are placeholders. The real Install Job row IJ-1042 is still Prairie Fork Gas, North District.

## How to check
Open the Job field on Readiness Exception and read the six selected fields. Then read IJ-1042 on the Admin data page.
