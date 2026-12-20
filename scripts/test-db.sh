#!/usr/bin/env bash
# Runs the migrations and access rule tests on a throwaway local Postgres.
# Needs Postgres 15+ client and server (psql, initdb, pg_ctl) on PATH or in /usr/lib/postgresql/*/bin.
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=$(dirname "$(ls -d /usr/lib/postgresql/*/bin/initdb 2>/dev/null | tail -1)" 2>/dev/null || dirname "$(command -v initdb)")
DIR=$(mktemp -d /var/tmp/ztm-pg-XXXX)
PORT=${PGTEST_PORT:-54331}
RUN=""
if [ "$(id -u)" = "0" ]; then chown postgres "$DIR"; RUN="su postgres -c"; fi
start() { if [ -n "$RUN" ]; then $RUN "$*"; else bash -c "$*"; fi; }
start "$BIN/initdb -D $DIR/data -A trust -U postgres >/dev/null && $BIN/pg_ctl -D $DIR/data -o '-p $PORT -k $DIR' -l $DIR/log -w start >/dev/null"
trap 'start "$BIN/pg_ctl -D $DIR/data -m fast stop >/dev/null"; rm -rf "$DIR"' EXIT
P="psql -X -q -v ON_ERROR_STOP=1 -h $DIR -p $PORT -U postgres"
$P -c "create database ztm" >/dev/null
$P -d ztm -f supabase/tests/_local_shim.sql >/dev/null
for f in supabase/migrations/*.sql; do $P -d ztm -f "$f" >/dev/null; done
$P -d ztm -f supabase/tests/rls.test.sql 2>&1 | sed -n 's/^.*NOTICE:  //p'
echo "All access rule tests passed."
