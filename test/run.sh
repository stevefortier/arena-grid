#!/usr/bin/env bash
# Headless CV self-test. Exit 0 iff all scenarios pass.
# Requires: node + `npm install` in this directory (puppeteer-core),
# and Chrome (override path with CHROME=...).
cd "$(dirname "$0")"
[ -d node_modules ] || npm install --no-fund --no-audit >/dev/null
node run.mjs || exit 1
# end-to-end claim-flow check: tap each of 6 runners, roster must grow
# to 6 athletes bound to 6 distinct person-tracks
exec node probeclaim.mjs
