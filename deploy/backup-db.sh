#!/usr/bin/env bash
# Dumps the Postgres database to a timestamped, gzipped file and deletes
# backups older than 14 days. Runs daily from root's crontab (see
# deploy/SETUP.md for the line) — only needed if Postgres is self-hosted on
# the VPS; a managed Postgres service usually handles this for you already.
set -euo pipefail
# Backups hold patient data: readable by their owner (root) only.
umask 077

DB_NAME="livora"
BACKUP_DIR="/var/backups/livora-db"
RETENTION_DAYS=14

if [ "$(id -u)" -ne 0 ]; then
  echo "backup-db.sh: run this as root (it dumps the database as the postgres user)." >&2
  exit 1
fi

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"
# pg_dump runs as postgres, which can't read root's home directory.
cd /

TIMESTAMP="$(date +%Y-%m-%d_%H%M%S)"
FILE="$BACKUP_DIR/livora_${TIMESTAMP}.sql.gz"
TMP="$FILE.partial"
# A failed or interrupted dump never leaves a file that looks like a backup.
trap 'rm -f "$TMP"' EXIT

# Postgres "peer" login only lets an OS user in as the database role with the
# same name, so root can't dump as "livora". The postgres superuser can read
# every database over the local socket without a password.
runuser -u postgres -- pg_dump --dbname="$DB_NAME" | gzip > "$TMP"
gzip -t "$TMP"
mv "$TMP" "$FILE"
echo "$(date '+%F %T') Backed up to $FILE ($(du -h "$FILE" | cut -f1))"

find "$BACKUP_DIR" -name 'livora_*.sql.gz' -mtime "+${RETENTION_DAYS}" -delete
