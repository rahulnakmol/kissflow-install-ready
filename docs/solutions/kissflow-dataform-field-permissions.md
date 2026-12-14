# Kissflow dataform field permissions

## Problem
Gates and Job status should be read-only for every role except Admin, while Deployment Planner can still edit the rest of Install Job.

## What failed
The field Settings, Validation, Visibility, Style and Event tabs have no Read-only control. Visibility is Visible or Hidden, and a visibility rule is not per role. The Roles page sets one access level for the whole dataform: No access, Read-only, Edit or Manage.

## What worked
Set the dataform radios. Admin and Deployment Planner are Edit on Install Job. The other four roles and User are Read-only. Material stays Read-only except Admin. Rahul accepted that the four fields stay editable for anyone with Edit.

## How to check
Open `https://development-kfdw-045.kissflow.com/appbuilder/Install_Ready_A00/role/list`, select a role, and read the Install Job and Material radios.
