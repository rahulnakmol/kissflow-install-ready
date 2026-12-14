#!/usr/bin/env bash
# Starts the mock SAP service and a Cloudflare Quick Tunnel so Kissflow's cloud can reach it.
# Writes MOCK_SAP_URL to .env and kissflow/urls.env, and the throwaway mock key to kissflow/mock.local.env.
# The laptop must stay awake and online from the first Kissflow integration until the demo ends.
set -uo pipefail
cd "$(dirname "$0")/.."
mkdir -p logs kissflow
PORT=8080
setkv() { local f=$1 k=$2 v=$3; touch "$f"; grep -v "^$k=" "$f" > "$f.tmp" || true; echo "$k=$v" >> "$f.tmp"; mv "$f.tmp" "$f"; }

# 1. A throwaway key for fictional demo data. Reused if it already exists.
# Prefer the saved file. A shell MOCK_SAP_KEY can be a different injected secret.
KEY=$(grep -E '^MOCK_SAP_KEY=.{16,}' kissflow/mock.local.env 2>/dev/null | grep -v replace-with | cut -d= -f2- || true)
[ -z "$KEY" ] && KEY=$(grep -E '^MOCK_SAP_KEY=.{16,}' .env 2>/dev/null | grep -v replace-with | cut -d= -f2-)
[ -z "$KEY" ] && KEY="${MOCK_SAP_KEY:-}"
if [ -z "$KEY" ]; then KEY=$(node -e "console.log(require('crypto').randomBytes(18).toString('hex'))"); setkv .env MOCK_SAP_KEY "$KEY"; fi
setkv kissflow/mock.local.env MOCK_SAP_KEY "$KEY"
setkv .env MOCK_SAP_KEY "$KEY"

# 1b. A hosted mock (HOSTING.md) wins: nothing runs on the laptop.
HOSTED=$(grep -E '^MOCK_SAP_URL=https://' kissflow/urls.env 2>/dev/null | grep -v trycloudflare | cut -d= -f2-)
if [ -n "$HOSTED" ] && curl -fs "$HOSTED/health" >/dev/null 2>&1; then
  setkv .env MOCK_SAP_URL "$HOSTED"
  echo "ok   using the hosted mock: $HOSTED"
  node scripts/check-mock.mjs; exit $?
fi

# 2. The mock, if not already running.
if ! curl -fs "http://localhost:$PORT/health" >/dev/null 2>&1; then
  (cd mock-sap; MOCK_SAP_KEY="$KEY" PORT=$PORT nohup node server.mjs > ../logs/mock.log 2>&1 & echo $! > ../logs/mock.pid)
  sleep 1
fi
curl -fs "http://localhost:$PORT/health" >/dev/null || { echo "FAIL mock did not start; see logs/mock.log"; exit 1; }
echo "ok   mock SAP on localhost:$PORT"

# 3. The tunnel. Reuse a live one, so the URL Kissflow already uses keeps working.
URL=$(grep -E '^MOCK_SAP_URL=https://.*trycloudflare\.com' kissflow/urls.env 2>/dev/null | cut -d= -f2-)
if [ -n "$URL" ] && curl -fs "$URL/health" >/dev/null 2>&1; then
  echo "ok   tunnel already live: $URL"
else
  if ! command -v cloudflared >/dev/null; then
    if command -v brew >/dev/null; then brew install cloudflared; else echo "FAIL install cloudflared (https://developers.cloudflare.com/tunnel/)"; exit 1; fi
  fi
  [ -n "$URL" ] && echo "note the old tunnel URL is dead. Every Kissflow field and integration that uses it must be updated (see BUILD_LOG.md)."
  nohup cloudflared tunnel --url "http://localhost:$PORT" > logs/tunnel.log 2>&1 & echo $! > logs/tunnel.pid
  for _ in $(seq 1 30); do URL=$(grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' logs/tunnel.log | head -1); [ -n "$URL" ] && break; sleep 1; done
  [ -n "$URL" ] || { echo "FAIL no tunnel URL; see logs/tunnel.log"; exit 1; }
  for _ in $(seq 1 20); do curl -fs "$URL/health" >/dev/null 2>&1 && break; sleep 2; done
  setkv kissflow/urls.env MOCK_SAP_URL "$URL"
fi
setkv .env MOCK_SAP_URL "$URL"

# 4. Keep a Mac awake while the tunnel runs.
if command -v caffeinate >/dev/null && [ -f logs/tunnel.pid ]; then nohup caffeinate -dims -w "$(cat logs/tunnel.pid)" >/dev/null 2>&1 & fi
echo "MOCK_SAP_URL=$URL"
node scripts/check-mock.mjs || { echo "The tunnel URL may need a minute to resolve. Run npm run mock:up again; it reuses this tunnel."; exit 1; }
