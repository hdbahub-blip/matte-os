#!/usr/bin/env bash
# Runs only on an isolated runner; no remote refs, credentials, data dumps or linked commands.
set -euo pipefail
export CI=true
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
command -v supabase >/dev/null
command -v docker >/dev/null
docker info --format '{{.ServerVersion}}' >/dev/null
# Existing services indicate that this machine is not a blank test runner.
node - <<'JS'
const net=require('node:net');
const probes=[54321,54322,8765].map(port=>new Promise((resolve,reject)=>{
  const server=net.createServer();
  server.on('error',()=>reject(Error('Port '+port+' is already in use; no isolated run started.')));
  server.listen(port,'127.0.0.1',()=>server.close(resolve));
}));
Promise.all(probes).catch(error=>{console.error(error.message);process.exitCode=1;});
JS
unset SUPABASE_ACCESS_TOKEN SUPABASE_DB_PASSWORD SUPABASE_PROJECT_ID SUPABASE_PROJECT_REF
stage="$(mktemp -d "${RUNNER_TEMP:-/tmp}/matte-supabase-stage.XXXXXXXX")"
server=''
started=0
cleanup() {
  local original=$?
  trap - EXIT
  if [[ -n "$server" ]]; then kill "$server" 2>/dev/null || true; fi
  if [[ "$started" == 1 ]]; then
    if ! (cd "$stage" && supabase stop --no-backup >/dev/null 2>&1); then
      echo 'Could not confirm local Supabase teardown.' >&2
      original=1
    fi
  fi
  rm -f -- "$stage/credentials.json"
  exit "$original"
}
trap cleanup EXIT
cd "$stage"
supabase init >/dev/null
test ! -e supabase/.temp/project-ref
mkdir -p supabase/migrations
# Reuse tracked migrations, not production. Leave out periodic retention SQL
# and rollback scripts: neither is needed for ephemeral test data.
for i in 0001_matte_os_cup 0003_cup_helper_hardening 0004_cup_quickmatch; do
  cp "$ROOT/cup/supabase/$i.sql" "supabase/migrations/2026010100${i:0:4}_cup_${i:5}.sql"
done
for i in 0001_study_cloud_secure 0002_study_unlink_answer_guard 0003_private_answers_no_realtime 0004_admin_owned_roles 0005_diary_draft_sync; do
  cp "$ROOT/study/supabase/$i.sql" "supabase/migrations/2026010200${i:0:4}_study_${i:5}.sql"
done
started=1
# Do not print the runner-local JWTs or database credentials.
supabase start --exclude studio,postgres-meta,imgproxy,logflare,vector,edge-runtime,storage-api,mailpit,supavisor >"$stage/start.log" 2>&1 || {
  echo 'Local Supabase start or schema setup failed.' >&2
  # Only diagnostics; never extract the credential summary.
  grep -Ei 'error|failed|sqlstate|container .*healthy|rate limit' "$stage/start.log" | grep -Eiv 'key|password|token|db url|api url' | tail -20 >&2 || true
  exit 1
}
umask 077
supabase status -o json >"$stage/credentials.json"
cd "$ROOT"
python3 -m http.server 8765 --bind 127.0.0.1 >"$stage/static.log" 2>&1 &
server=$!
for _ in 1 2 3 4 5; do
  curl -fsS --noproxy '*' http://127.0.0.1:8765/index.html >/dev/null && break
  sleep 1
done
node tests/supabase-staging-study-e2e.js "$stage/credentials.json"
echo 'Study Cloud real Supabase checks finished. Testing Cup through real PostgREST.'
MATTE_STAGE_ANON_KEY="$(node -p "require(process.argv[1]).ANON_KEY" "$stage/credentials.json")" \
  node tests/cup-e2e.js http://127.0.0.1:8765/ http://127.0.0.1:54321/
