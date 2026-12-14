#!/usr/bin/env bash
# One-time setup the agent runs at kickoff. Safe to run again.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f .env ] || cp .env.example .env
npm install --no-fund --no-audit
npx playwright install chromium
(cd mock-sap && node --test) | grep -E "^# (pass|fail)"
if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  git init -q && git add -A && git commit -qm "Initial handoff" && echo "git: repository created"
fi
echo "PASS setup"
