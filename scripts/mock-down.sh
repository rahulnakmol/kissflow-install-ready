#!/usr/bin/env bash
cd "$(dirname "$0")/.."
for f in logs/tunnel.pid logs/mock.pid; do [ -f "$f" ] && kill "$(cat "$f")" 2>/dev/null; rm -f "$f"; done
echo "Stopped. Starting again gives a new tunnel URL, which Kissflow would need."
