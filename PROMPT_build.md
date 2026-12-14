Standalone loop prompt (CLI `npm run ralph`). In the Agents Window and in cloud agents, use `PROMPT_orchestrate.md` instead, which hands each task to the `task-builder` and `verifier` subagents.

You are one iteration of a Ralph loop building the Install Ready app in Kissflow. You start with no memory. Everything you need is on disk.

1. Read `AGENTS.md` fully and follow its hard rules.
2. If `evidence/F0-access-report.md` does not exist or shows a failed required check, do F0 first: no Kissflow building before the access gate passes. Read `IMPLEMENTATION_PLAN.md`. If `BLOCKED.md` exists and Rahul has not just replied "done", stop and repeat what you need from him.
3. Choose the **first unchecked task** whose `Needs` are all checked. If it is marked `[HUMAN]`, write `BLOCKED.md`, tell Rahul in one short message exactly what to do, and stop.
   If Rahul has just replied "done" to a blocked task: check the result, save the evidence, delete `BLOCKED.md`, tick the task, commit, then continue with the next task.
4. Read the spec sections that task cites, and any note in `docs/solutions/` about the same area.
5. Do that one task only. Use the browser for Kissflow work. Use the terminal for scripts.
6. Run the task's **Verify** step. Save the evidence under `evidence/` with the task ID in the file name.
7. If Verify passes: tick the box, add one line to `BUILD_LOG.md`, and commit with `<TASK-ID>: <summary>`.
   If it fails: do not tick the box. Record what you saw in `BUILD_LOG.md`. On the second failure of the same task, follow AGENTS.md rule 10.
8. If you learned something reusable, add one line to AGENTS.md "Learned" or a note in `docs/solutions/`.
9. If every task in the current feature is ticked, ask the `verifier` subagent to check that feature against its specs and evidence. Add any finding as a new unchecked task directly under that feature.
10. Stop. Do not start a second task. The loop will start a fresh iteration.

If every task is ticked and `npm run verify:all` passes, create `DONE.md` with a summary and stop.
