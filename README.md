# Install Ready: build and demo handoff

This repo builds the **Install Ready** prototype on Kissflow with Grok Build, using a Ralph loop and Every's compound engineering skills. It then records two narrated demo videos: one for the Kissflow panel, one written as if for the client.

**Deadline:** the session is on Tuesday 15 December 2026. Send the pre-read and video by **Monday 20:00 IST**.

## Read this first

1. **The Kissflow app is built through the browser, not with code.** Kissflow has no app-definition API, so the agent clicks through the form builder, workflow designer and integration builder. That is the slow and fragile part, so run the loop **supervised**.
2. **Build a vertical slice first.** The plan makes the Shortage path work end to end before anything else. By the **Monday 09:00 checkpoint**, Slice 1 (task F4.6) must pass. If it doesn't, stop agent work in Kissflow, finish the slice by hand, and let the agent do the video.
3. **Sleep.** Stop the loop at 01:00 and restart at 06:00. Don't leave an agent running unattended in the Kissflow admin overnight.
4. **Evidence decides what is true.** A task is done only when its Verify step passes and its evidence file exists. Deck slide 14 ("the app runs in Kissflow") and slide 25 ("tested in the prototype") are true only for what passed.

## What is in the repo

| Path | What it is |
|---|---|
| `KICKOFF.md` | The single prompt that starts everything |
| `HOSTING.md` | Hosting the mock on Grok Build Apps, with the cloud-agent brief |
| `AGENTS.md` | Rules and commands loaded every iteration |
| `PROMPT_orchestrate.md` | The loop prompt: pick a task, hand it to task-builder, check it with verifier, commit |
| `PROMPT_build.md`, `PROMPT_plan.md` | Standalone CLI loop prompts: build one task, or re-plan |
| `STATE.md` | What exists now, updated after every verified task |
| `IMPLEMENTATION_PLAN.md` | 13 features with checkpoints. Each task has Needs, Verify and an evidence file |
| `specs/` | Requirements, split from the build plan already checked against your instance |
| `facts.json` | The demo numbers. Narration and tests are checked against it |
| `mock-sap/`, `seed-data/` | The mock SAP service (10 tests) and the CSV data |
| `scripts/` | Loop runner, sign-in profiles, mock checks, SAP journal checks, claims lint |
| `video/` | Narration scenes, Grok TTS, Playwright recorder, ffmpeg assembly, review checklist |
| `kissflow/` | Configuration ledger and page URLs for the recorder |
| `.cursor/` | Rule, stop hook, and the `task-builder` and `verifier` subagents (these also load in cloud agents) |
| `.grok/` | The same rule and subagent for the `grok` CLI |
| `docs/solutions/` | Compound engineering learnings, written as the build goes |

## Start

Follow **`KICKOFF.md`**. The build runs as a Grok Build **cloud agent** on `github.com/rahulnakmol/kissflow-install-ready`, using Grok 4.7 at High effort, with a local fallback. You make the repo private, push these files, add two cloud secrets, and paste one prompt. The agent sets up its VM, hosts the mock SAP API as a Grok Build App, asks you to take over its desktop to sign in to Kissflow, runs the access preflight, and then builds.

## How accuracy is protected

- **Orchestrator, builder and verifier.** `PROMPT_orchestrate.md` hands each task to the `task-builder` subagent, then to a read-only `verifier` subagent. Each starts with a clean context, so long sessions don't blur. A task is ticked only after the verifier passes it on the live app. Two failures stop the run and ask you.
- **State on disk.** `STATE.md`, `kissflow/ledger.md` and `BUILD_LOG.md` hold everything a fresh session needs. Nothing depends on chat memory.
- **Read-back.** After every save in Kissflow, the builder reloads and compares with the spec field by field. Evidence is captured after the reload.
- **Gates and regression.** Gate 1 (data), Slice 1 (Shortage end to end) and the acceptance tests are re-checked after each feature.

## One login, every role

The developer sandbox has one login, your Google account, so the demo shows everything in one session. The agent adds you to all five app roles (task F2.3). Every step then lands in your My Tasks, and you play the warehouse lead, Quality, the planner, the field supervisor and operations in turn. The narration and title card say so. Role security is still configured as the design specifies, and it is shown through the permission settings and each step's form.

## The mock SAP service: hosted, with a tunnel as fallback

**Preferred:** host it on Grok Build Apps with a stable public URL (`HOSTING.md`, about 20 minutes, needs a cloud agent and a private GitHub repo). Kickoff starts this in parallel, and `npm run test:remote` must pass before Kissflow is pointed at it.

**Fallback:** `npm run mock:up` runs the mock on your laptop and opens a Cloudflare Quick Tunnel, so Kissflow's cloud can call it. No account is needed. Three consequences:

- **Keep the laptop awake and online** from the first integration until the demo ends. On a Mac, the script keeps it awake while the tunnel runs.
- **The URL changes if the tunnel restarts.** Running `npm run mock:up` again reuses a live tunnel. If it has to start a new one, every Kissflow field that uses the old URL must be updated.
- Once the hosted mock passes its tests, `npm run mock:up` switches to it automatically.

## How the loop runs

Kickoff creates `RALPH_ACTIVE`, which turns on the stop hook in `.cursor/hooks.json` (hooks run in cloud agents too). Each time the agent finishes a task, the hook sends it back to `PROMPT_orchestrate.md` for the next one, up to 60 in a row. It pauses when `BLOCKED.md`, `STOP` or `DONE.md` exists. Context stays small because each task runs in a fresh subagent. Locally, you can start a new chat after a feature with the restart line in `KICKOFF.md`. **In a cloud agent, never start a new agent mid-build**: a new VM is signed out of Kissflow. Send follow-ups to the same agent, and reply `continue` if it stops without asking for anything.

**Optional: CLI mode with fresh context each iteration (classic Ralph).** Useful for the scripted work (F9, F10, F12). Install the CLI (`curl -fsSL https://x.ai/cli/unified/install.sh | bash`), run `npm run login` once, add `pw_kissflow` from `grok-config.example.toml` to `~/.grok/config.toml`, then:

```bash
npm run ralph -- build 10   # stops on BLOCKED.md, DONE.md, STOP, a grok error, or 3 iterations without a commit
```

The docs don't say how `grok -p` handles approvals without `--always-approve`. Try one harmless task first, and never leave `--always-approve` running unattended.

## Compound engineering in this loop

- **Plan:** `IMPLEMENTATION_PLAN.md` is the plan. Re-plan with `npm run ralph -- plan 1` if the build drifts.
- **Work:** one task per iteration, with tests and evidence as backpressure.
- **Review:** after each feature, the `verifier` subagent checks Kissflow work against the specs, and `ce-code-review` checks code changes. Findings become new tasks.
- **Compound:** after any task that needed a second attempt, a note goes in `docs/solutions/` (`ce-compound`), and later iterations read it first.

## The demo videos (3 to 4 minutes each)

```bash
npm run voices                     # sample each Grok voice; set VOICE_ID in .env
npm run lint:claims                # narration numbers match facts.json
npm run tts -- client && npm run tts -- interviewer
npm run record -- --dry            # every scene and off-camera step runs
npm run record                     # reset demo data first
npm run assemble -- client && npm run assemble -- interviewer
```

Both videos disclose on screen that the narration is an AI voice. The client version also says it out loud. The interviewer version says AI coding agents helped build the app. Keep both disclosures: a synthetic voice the panel mistakes for yours would hurt more than it helps. Present the live session in your own voice.

**Fallback if the recorder fights the Kissflow UI:** record the screen yourself while following `video/scenes.json`, then lay the generated narration under it, or narrate it live. Don't let the tooling cost you the Monday deadline.

## Safety

- The mock key is generated for fictional data and used nowhere else. Keep this repo private, and rotate the xAI and Kissflow keys after the interview.
- `.cursorignore` keeps `.env` and `profiles/` out of the agent's reach. Scripts read `.env` themselves.
- Check evidence screenshots for visible key values before committing.

## Before anything is sent

- `npm run verify:all` passes.
- You have watched both videos against `video/REVIEW_CHECKLIST.md`.
- Slide 14 and the pre-read describe only what was built and tested. The pre-read email's "six minutes to watch" becomes "about four".

## Sources for the tool choices

Grok Build docs, read 13 December 2026, at `docs.grok.com/build`: browser tool, run modes, rules, skills, subagents, hooks, plugins, CLI reference and headless scripting. Compound engineering: `github.com/EveryInc/compound-engineering-plugin`. Ralph: Geoffrey Huntley, `ghuntley.com/ralph`. Grok TTS: `docs.x.ai`, text to speech. Playwright MCP flags: `github.com/microsoft/playwright-mcp`.
