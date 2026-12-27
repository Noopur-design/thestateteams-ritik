#!/usr/bin/env bash
# Tries deploy/ for real: installs the website on THIS computer and then breaks it in several ways. Only for a computer that is thrown
# away afterwards, such as the one of .github/workflows/server.yml.
#
#   tests/server.sh install   then the browser tests with E2E_SERVER, see playwright.config.ts
#   tests/server.sh try
set -Eeuo pipefail
trap 'echo "✗ Line $LINENO: $BASH_COMMAND" >&2' ERR
ROOT=/opt/clipbomber
WORK=/var/tmp/clipbomber-test
DOMAIN=www.clipbomber.internal
# Whoever makes this file knows what happens
[[ -e /etc/clipbomber-test-server ]] || { echo "This is not a computer for tests." >&2 && exit 1; }

is() { [[ $1 == "$2" ]] || { echo "✗ $3: expected $2, got $1" >&2 && return 1; }; }
ok() { echo "✓ $*"; }
sql() { clipbomber compose exec -T db psql -qAt -U clipbomber_owner clipbomber <<<"$1"; }
version_of() { git -C "$ROOT/app" log -1 --format=%s "$1"; }
status_of() { curl -sk -o /dev/null -m 40 -w '%{http_code}' --resolve "$DOMAIN:443:127.0.0.1" "https://$DOMAIN$1"; }
online() { cat "$ROOT/state/current"; }
# A new version on "GitHub": push <message> <command that changes something>
push() {
  (cd "$WORK/work" && bash -c "$2" && git add -A && git -c user.name=Test -c user.email=test@example.com commit -q --allow-empty -m "$1" && git push -q origin main)
}

cmd_install() {
  mkdir -p "$WORK" "$ROOT"
  git config --system --add safe.directory '*'
  git clone -q --bare . "$WORK/repository.git"
  git -C "$WORK/repository.git" branch -f main "$(git rev-parse HEAD)"
  git clone -q --branch main "$WORK/repository.git" "$WORK/work"
  # An address that no DNS knows. Caddy makes its own certificate for it.
  printf "DOMAIN='%s'\n" "$DOMAIN" >"$ROOT/settings.env"
  CLIPBOMBER_REPOSITORY=$WORK/repository.git bash deploy/install.sh
  # The tests decide themselves when an update comes
  systemctl stop clipbomber-update.timer
  is "$(status_of /)" 200 "the home page"
  is "$(status_of /api/ready)" 200 "the database"
  is "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1/)" 302 "without HTTPS"
}

cmd_try() {
  local first before
  first=$(online)
  clipbomber status

  sql "insert into clients (id, name) values ('kept', 'Kept')"
  clipbomber backup
  before=$(clipbomber backups | tail -n 1 | awk '{ print $NF }')
  sql "delete from clients where id = 'kept'"
  clipbomber restore "$before" <<<RESTORE
  is "$(sql "select name from clients where id = 'kept'")" Kept "the client after the restore"
  ok "A backup can be put back"
  head -c 9000 "$ROOT/backups/$before" >"$ROOT/backups/damaged.dump.enc"
  chown 1000 "$ROOT/backups/damaged.dump.enc"
  if clipbomber restore damaged.dump.enc <<<RESTORE; then return 1; fi
  is "$(sql "select name from clients where id = 'kept'")" Kept "the client after a damaged file"
  rm "$ROOT/backups/damaged.dump.enc"
  ok "A damaged backup changes nothing"
  systemctl start clipbomber-night.service
  ok "The work of the night"

  # Switched off in the panel: that is on purpose, and no command may take it for a mistake
  sql "insert into site_parts (state, key, value) values ('live', 'switches', '{\"isOffline\": true}') on conflict (state, key) do update set value = excluded.value"
  clipbomber stop
  clipbomber start
  is "$(status_of /)" 503 "the home page while the kill switch is on"
  is "$(status_of /admin)" 200 "the panel while the kill switch is on"
  clipbomber restart
  clipbomber domain "$DOMAIN" --anyway
  sql "delete from site_parts where key = 'switches'"
  clipbomber restart
  is "$(status_of /)" 200 "the home page after the kill switch"
  ok "The commands work while the website is switched off in the panel"

  push "Cannot be built" "echo 'export const wrong: number = \"text\";' >>lib/server/env.ts"
  if clipbomber update; then return 1; fi
  is "$(online)" "$first" "the version after one that cannot be built"
  is "$(status_of /)" 200 "the home page after it"
  push "Cannot migrate" "git checkout -q HEAD~1 -- . && echo 'create table clients (id int);' >migrations/9001_wrong.up.sql"
  if clipbomber update; then return 1; fi
  is "$(online)" "$first" "the version after one that cannot migrate"
  push "Does not start" "git rm -qf migrations/9001_wrong.up.sql && echo 'process.exit(1);' >scripts/start.mjs"
  if clipbomber update; then return 1; fi
  is "$(online)" "$first" "the version after one that does not start"
  is "$(status_of /)" 200 "the home page after it"
  # By itself, the server does not try it again and again
  clipbomber update --auto
  is "$(online)" "$first" "the version after the automatic update"
  ok "Broken versions stay out"

  # Left behind by a full disk or a power cut in the middle of an update
  echo half >>"$ROOT/app/package.json"
  echo half >"$ROOT/app/migrations/9009_half.up.sql"
  touch "$ROOT/app/.git/index.lock"
  push "Works" "git checkout -q $first -- . && echo 'create table later (id int primary key);' >migrations/9002_later.up.sql"
  clipbomber update --auto
  [[ $(online) != "$first" ]]
  is "$(sql "select count(*) from later")" 0 "the new table"
  is "$(sql "select name from clients where id = 'kept'")" Kept "the client after the update"
  clipbomber rollback
  is "$(online)" "$first" "the version after the rollback"
  clipbomber update --auto
  is "$(online)" "$first" "the version that was taken back"
  # A new address builds the same version again, and must not bring back the other one
  clipbomber domain "$DOMAIN" --anyway
  clipbomber update --auto
  is "$(version_of HEAD)" "$(version_of "$first")" "the version after a new address"
  is "$(status_of /)" 200 "the home page after the rollback"
  ok "An update, and the way back"

  clipbomber stop
  is "$(status_of /)" 503 "the home page of a stopped website"
  is "$(curl -sk -m 5 --resolve "$DOMAIN:443:127.0.0.1" "https://$DOMAIN/pricing" | grep -c 'Back in a moment</h1>')" 1 "what visitors read then"
  clipbomber start
  is "$(status_of /)" 200 "the home page after starting"
  clipbomber status
  ok "Everything"
}

case ${1:-} in
  install) cmd_install ;;
  try) cmd_try ;;
  code) sed -n "s/^SETUP_CODE='\(.*\)'/\1/p" "$ROOT/settings.env" ;;
  logs)
    clipbomber status || true
    tail -n 60 "$ROOT/state/build.log" || true
    clipbomber logs app 60 || true
    clipbomber logs caddy 20 || true
    ;;
  *) echo "tests/server.sh install, try, code or logs" >&2 && exit 1 ;;
esac
