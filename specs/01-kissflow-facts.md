# Kissflow facts already checked

> Requirements only. How to work is in AGENTS.md and PROMPT_build.md. Verified against the instance and Kissflow help on 10 December 2026.

## 3. Facts already checked

Read in the instance and in Kissflow's help centre on 10 December 2026.

- The plan is Enterprise (trial), 50 users, and **ends on 21 December 2026**. Rahul has admin menus, the connector builder and two environments.
- Production is `kfdw-045.kissflow.com`. Development is `development-kfdw-045.kissflow.com`.
- You create an app in production, then **Manage > Edit app** opens the builder in development.
- An app must be **Run** at least once before it can be deployed.
- After the first deployment **all integrations are off**. Turn each one on and reconnect it.
- **Data does not move** from development to production. Import the CSV files again.
- CSV import works only from a page that shows the dataform's **All items** view with **Import** switched on. Imported rows **do not fire** integration triggers.
- **Test action** in an integration runs for real and creates real records.
- An integration can update a process item **only while it is in progress**. This is why SAP posting happens before the last step, not after it.
- Auto retry is off by default and can create duplicates. The mock SAP service needs an `Idempotency-Key`, so a retry is safe.
- The **Analytics** module can lag by up to an hour. For anything shown live, use dataform views and reports instead.
- The API limit is 400 calls a minute, including calls made by the interface.
