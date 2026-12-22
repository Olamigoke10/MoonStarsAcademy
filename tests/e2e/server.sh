#!/usr/bin/env bash
# Starts the built site on a throwaway database. Set E2E_DATABASE_URL to use real
# Postgres instead; it must be an empty database made for testing.
set -euo pipefail
export DATABASE_URL="${E2E_DATABASE_URL:-}"
if [ -n "$DATABASE_URL" ]; then
  npx tsx scripts/migrate.ts
else
  PGLITE_DIR="$(mktemp -d)/pg"
  export PGLITE_DIR
fi
USER_PASSWORD="office password" npx tsx scripts/user.ts --email office@example.com --role admin
exec npx next start -p "$PORT"
