#!/usr/bin/env bash
# Headless CV self-test: synthetic ground-truth scenarios + pattern logic.
# Exit 0 iff ALL PASS. Override the browser with CHROME=/path/to/chrome.
set -e
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
PAGE="file://$(cd "$(dirname "$0")/.." && pwd)/index.html?selftest"
OUT=$("$CHROME" --headless=new --disable-gpu --mute-audio \
  --virtual-time-budget=90000 --dump-dom "$PAGE" 2>/dev/null)
echo "$OUT" | grep -oE "(PASS|FAIL)</span>[^<]*|mean [0-9][^<]*|[0-9]+ burn onsets[^<]*" | sed 's|</span>||'
# judge by RENDERED result rows only (the page source itself contains the
# words PASS/FAIL inside the inline script — "FAIL</span>" exists only in
# the rendered report)
if echo "$OUT" | grep -q "FAIL</span>"; then
  echo "— FAILURES"
  exit 1
elif echo "$OUT" | grep -q "PASS</span>"; then
  echo "— ALL PASS"
else
  echo "— NO RESULTS (suite did not finish)"
  exit 1
fi
