#!/usr/bin/env bash
# Ralph loop for the Grok Build CLI: a fresh session every iteration, state on disk.
# Usage: scripts/ralph.sh [build|plan] [max_iterations]
#   RALPH_MODEL=<id from `grok models`>   optional
#   RALPH_APPROVE=--always-approve        only when you accept unattended tool use (see README)
set -uo pipefail
cd "$(dirname "$0")/.."
# Load RALPH_* settings from .env if present (values already exported in the shell win).
if [[ -f .env ]]; then while IFS='=' read -r k v; do [[ $k =~ ^RALPH_[A-Z_]+$ && -z "${!k:-}" ]] && export "$k=$v"; done < .env; fi
MODE="${1:-build}"; MAX="${2:-25}"
PROMPT_FILE="PROMPT_${MODE}.md"
[[ -f "$PROMPT_FILE" ]] || { echo "No $PROMPT_FILE"; exit 1; }
command -v grok >/dev/null || { echo "Install the Grok Build CLI first (README, F0.2)"; exit 1; }
mkdir -p logs
nocommit=0
for ((i = 1; i <= MAX; i++)); do
  [[ -f STOP ]] && { echo "STOP file found. Delete it to continue."; exit 0; }
  [[ -f BLOCKED.md ]] && { echo "Blocked. Rahul, please read:"; cat BLOCKED.md; exit 2; }
  [[ -f DONE.md ]] && { echo "All tasks done."; exit 0; }
  if [[ "$MODE" == build ]] && ! grep -q '^- \[ \]' IMPLEMENTATION_PLAN.md; then echo "No open tasks."; exit 0; fi
  ts=$(date +%Y%m%d-%H%M%S)
  before=$(git rev-parse HEAD 2>/dev/null || echo none)
  echo "=== $MODE iteration $i of $MAX, $ts ==="
  # shellcheck disable=SC2086
  grok --no-auto-update -p "$(cat "$PROMPT_FILE")" --output-format streaming-json \
       --max-turns "${RALPH_MAX_TURNS:-150}" ${RALPH_MODEL:+-m "$RALPH_MODEL"} ${RALPH_APPROVE:-} \
       > "logs/$ts-$MODE.jsonl" 2> "logs/$ts-$MODE.err"
  code=$?
  after=$(git rev-parse HEAD 2>/dev/null || echo none)
  echo "grok exit $code; last commit: $(git log -1 --pretty=%s 2>/dev/null)"
  if (( code != 0 )); then echo "grok failed (exit $code). See logs/$ts-$MODE.err"; exit 4; fi
  [[ "$MODE" == plan ]] && exit $code
  if [[ "$before" == "$after" ]]; then nocommit=$((nocommit + 1)); else nocommit=0; fi
  if (( nocommit >= 3 )); then
    echo "Three iterations without a commit. Stopping so a person can look at logs/ and BUILD_LOG.md."; exit 3
  fi
  sleep 3
done
echo "Reached $MAX iterations."
