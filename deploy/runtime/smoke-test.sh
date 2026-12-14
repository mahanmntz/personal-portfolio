#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
fixture=$(mktemp)
child=
trap '[[ -z "$child" ]] || kill "$child" 2>/dev/null || :; rm -f "$fixture" "$fixture.log" "$fixture.body"' EXIT
printf 'null' > "$fixture"
test -f .next/standalone/server.js
cp -R public .next/standalone/
cp -R .next/static .next/standalone/.next/
PORT=3088 HOSTNAME=127.0.0.1 PORTFOLIO_SMOKE_FIXTURE="$fixture" \
  node --require "$(pwd)/deploy/runtime/test-fresh-project.cjs" .next/standalone/server.js >"$fixture.log" 2>&1 &
child=$!
origin=http://127.0.0.1:3088
for ((i=0;i<20;i++)); do
  if curl -fsS -o /dev/null --noproxy '*' "$origin/"; then break; fi
  sleep 1
done
code=$(curl -sS -o "$fixture.body" -w '%{http_code}' --noproxy '*' "$origin/projects/runtime-smoke-project")
# Next may have already streamed a loading shell when it emits notFound.
if [[ "$code" != 404 ]]; then
  grep -q 'NEXT_HTTP_ERROR_FALLBACK;404\|name="robots" content="noindex"' "$fixture.body"
fi
printf '%s' '{"_id":"fixture","slug":"runtime-smoke-project","name":"Portfolio Live Smoke A","tagline":"Fresh content probe","description":[]}' > "$fixture"
curl -fsS --noproxy '*' "$origin/projects/runtime-smoke-project" > "$fixture.body"
grep -q 'Portfolio Live Smoke A' "$fixture.body"
printf '%s' '{"_id":"fixture","slug":"runtime-smoke-project","name":"Portfolio Live Smoke B","tagline":"Edit on the same process","description":[]}' > "$fixture"
curl -fsS --noproxy '*' "$origin/projects/runtime-smoke-project" > "$fixture.body"
grep -q 'Portfolio Live Smoke B' "$fixture.body"
! grep -q 'Portfolio Live Smoke A' "$fixture.body"
for route in / /about /projects /projects/studo /blog /studio /studio/structure; do
  curl -fsS --noproxy '*' --max-time 20 -o /dev/null "$origin$route"
done
curl -fsS --noproxy '*' -D - -o /dev/null "$origin/projects" | grep -i 'cache-control:.*no-store'
echo 'PASS: new slug and edited HTML are visible on the same running app; existing routes are healthy.'
