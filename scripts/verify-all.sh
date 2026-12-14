#!/usr/bin/env bash
# Everything that can be checked without clicking in Kissflow.
set -u
cd "$(dirname "$0")/.."
status=0
run() { echo "--- $1"; shift; "$@" || status=1; }
run "mock unit tests" npm run --silent test:mock
run "narration claims" npm run --silent lint:claims
run "preflight" npm run --silent preflight
if [ -f .env ] && grep -q '^MOCK_SAP_URL=https' .env; then
  run "mock reachable" npm run --silent check:mock
else
  echo "--- mock reachable: skipped (no MOCK_SAP_URL in .env)"
fi
echo "--- secrets check"
if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then echo "FAIL not a git repo yet (run git init)"; status=1; fi
if git ls-files | grep -E '(^|/)\.env$|profiles/' >/dev/null 2>&1; then echo "FAIL a secret or profile is tracked by git"; status=1; else echo "ok   no .env or profiles tracked"; fi
if git grep -nE 'xai-[A-Za-z0-9]{20,}|MOCK_SAP_KEY=[^ ]{8,}' -- ':!*.example' ':!scripts/verify-all.sh' | grep -v 'replace-with' >/dev/null 2>&1; then echo "FAIL something that looks like a key is committed"; status=1; else echo "ok   no keys in tracked files"; fi
[ $status -eq 0 ] && echo "PASS verify:all" || echo "FAIL verify:all"
exit $status
