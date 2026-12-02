#!/usr/bin/env bash
# Headless CV self-test. Exit 0 iff all scenarios pass.
# Requires: node + `npm install` in this directory (puppeteer-core),
# and Chrome (override path with CHROME=...).
cd "$(dirname "$0")"
[ -d node_modules ] || npm install --no-fund --no-audit >/dev/null
exec node run.mjs
