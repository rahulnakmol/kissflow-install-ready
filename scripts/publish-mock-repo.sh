#!/usr/bin/env bash
# Puts mock-sap/ in its own private GitHub repo, so a Grok Build cloud agent can deploy it as an App.
# Needs the GitHub CLI signed in (`gh auth login`, done by Rahul).
set -euo pipefail
cd "$(dirname "$0")/.."
NAME="${1:-install-ready-mock-sap}"
command -v gh >/dev/null || { echo "Install the GitHub CLI (brew install gh), then run gh auth login"; exit 1; }
gh auth status >/dev/null 2>&1 || { echo "BLOCKED: Rahul must run gh auth login"; exit 2; }
TMP=$(mktemp -d); cp -R mock-sap/. "$TMP/"; cp HOSTING.md "$TMP/DEPLOY_BRIEF.md"
cd "$TMP"; printf 'node_modules/\n.env\n' > .gitignore
git init -q && git add -A && git commit -qm "Mock SAP service for the Install Ready demo"
if gh repo view "$NAME" >/dev/null 2>&1; then
  git remote add origin "$(gh repo view "$NAME" --json sshUrl -q .sshUrl)" && git push -fq origin HEAD:main
else
  gh repo create "$NAME" --private --source . --push >/dev/null
fi
echo "Pushed: $(gh repo view "$NAME" --json url -q .url)"
