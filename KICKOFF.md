# Kickoff

The build runs as a **Grok Build cloud agent** on `github.com/rahulnakmol/kissflow-install-ready`, with Grok 4.7 at High effort. If the cloud path is not working by **Monday 11:00 IST**, use the local kickoff at the end of this page: same repo, same prompts.

## Once, before starting (about 15 minutes)

1. **Make the repo private.** On GitHub, open Settings > General > Danger Zone > Change visibility. Evidence screenshots of your Kissflow account, the build log and your interview material will be committed. The mock key and other secrets are git-ignored either way.
2. **Push these files.** In this folder:
   ```bash
   git init -b main && git add -A && git commit -m "Install Ready build handoff"
   git remote add origin https://github.com/rahulnakmol/kissflow-install-ready.git
   git push -u origin main
   ```
   If GitHub rejects the push because the repo already has a README or licence, run `git pull --rebase origin main`, then push again.
3. **Cloud agent secrets.** At grok.com/dashboard/cloud-agents > Secrets, add:
   - `MOCK_SAP_KEY`: a random value. Generate one with `openssl rand -hex 18` and save it in your password manager. The same value goes into the hosted mock's secret.
   - `XAI_API_KEY`: your xAI key, for the narration later. This one is optional now.

   Secrets reach an agent only when it starts, so add them before step 4.
4. **Start the cloud agent.** In the Agents Window, choose **Cloud** in the dropdown, pick the repo, choose **Grok 4.7** with effort **High**, and paste the prompt below.

## The prompt (paste as is)

> You are a cloud agent building the Install Ready prototype in my Kissflow developer sandbox for my demo on Tuesday 15 December. Follow this repository's files exactly.
>
> 1. Read README.md, AGENTS.md, STATE.md, PROMPT_orchestrate.md and IMPLEMENTATION_PLAN.md. The clock in IMPLEMENTATION_PLAN.md is already agreed (see STATE.md); follow it.
> 2. Set up this VM: run `npm run setup`. If you can, save the environment so that later cloud agents start ready.
> 3. Host the mock SAP service as an App from the `mock-sap/` folder only, following HOSTING.md. Ask me to enter the `MOCK_SAP_KEY` secret and to approve publishing with Public visibility. Write `MOCK_SAP_URL=<live URL>` to `kissflow/urls.env` and commit. Then run `npm run mock:up` (it uses the hosted URL) and `npm run test:remote -- --persist 120`. Don't run a tunnel on this VM: it dies with the VM. If hosting fails, ask me to run the tunnel on my laptop (task F0.8).
> 4. Open https://development-kfdw-045.kissflow.com in the desktop browser and stop. Ask me to take control of the desktop, sign in with Google, and hand control back. Never type my credentials.
> 5. Run the access preflight: `npm run preflight` (F0.4), the read-only Kissflow access check (F0.5) and the access report (F0.6). Tell me in one message what passed and what I must fix. Build nothing in Kissflow until every required check passes.
> 6. Check that a subagent can use the browser: ask the `verifier` subagent to report the title of the current Kissflow page. Write `Subagent browser: yes` or `no` in STATE.md. If no, tell me; you will build and verify each task yourself, with a full read-back after every save.
> 7. Create an empty file named RALPH_ACTIVE, commit, and follow PROMPT_orchestrate.md: one task at a time, built by `task-builder`, checked by `verifier`, then committed. Keep `STATE.md` current after every task.
> 8. When you need me, write BLOCKED.md and tell me in one short message exactly what to do. When I reply "done", check it, delete BLOCKED.md and carry on.
> 9. Respect the checkpoints in IMPLEMENTATION_PLAN.md. Push your branch after every feature.

## What you will be asked to do

| When | What |
|---|---|
| Hosting | Enter `MOCK_SAP_KEY` for the App and approve publishing as Public |
| Sign-in | Take control of the cloud desktop, sign in to Kissflow with Google (your phone may ask you to confirm a new device), then hand control back |
| After preflight | Fix anything the access report lists |
| F1.7 | Read the spike results and reply "done" |
| F3.7 and resets | Import a CSV file in Kissflow, if the agent's browser cannot upload it |
| F4.4 | Enter the Kissflow access key the integrations ask for |
| F10 | Recording runs on your laptop (see below) |
| F10.6 | Watch both videos and approve them |

## Recording the videos (on your laptop)

The cloud agent builds and verifies the app. The two videos are recorded on your laptop, so the files stay with you and Chrome uses your normal Google sign-in. When F9 is done, pull the agent's branch, open the folder in Grok Build, and paste:

> Continue the Install Ready build locally from task F10.0: read AGENTS.md, STATE.md and PROMPT_orchestrate.md, then carry on.

## Local kickoff (fallback)

Open the folder in Grok Build (File > Open Folder), choose Grok 4.7 at High, and paste:

> Build the Install Ready prototype in my Kissflow developer sandbox for my demo on Tuesday. Read README.md, AGENTS.md, STATE.md, PROMPT_orchestrate.md and IMPLEMENTATION_PLAN.md. Run `npm run setup`, then `npm run mock:up` (a hosted mock URL in kissflow/urls.env is used if present; otherwise a tunnel). Open https://development-kfdw-045.kissflow.com in your browser and wait until I reply "signed in". Never type my credentials. Then run the access preflight (F0.4 to F0.6) and report. When the gate is green, create RALPH_ACTIVE and follow PROMPT_orchestrate.md, one task at a time. When you need me, write BLOCKED.md and tell me exactly what to do.

**Browser approvals (local only).** By default, each browser action waits for your click. While you're watching, allow browser actions under Settings > Agents > Auto-Run, and turn it back off before you step away.

**Cloud agent: keep one agent for the whole build.** A new cloud agent is a new VM: signed out of Kissflow, and without `RALPH_ACTIVE` or `BLOCKED.md`. Send follow-ups to the same agent. If it stops without `BLOCKED.md` or `DONE.md`, reply `continue`. If a new agent is unavoidable, repeat steps 2, 4 and 7 of the prompt.

**Restarting locally.** In a new chat, paste: "Continue the Install Ready build: read AGENTS.md, STATE.md and PROMPT_orchestrate.md, then carry on."
