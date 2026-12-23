#!/bin/sh
# Golden Farms — restore a backup made by scripts/backup.sh.
#
# Usage:  DATABASE_URL=postgres://.../goldenfarms_restore MEDIA_DIR=/srv/goldenfarms/media \
#           scripts/restore.sh <goldenfarms-db-*.dump> [goldenfarms-media-*.tar.gz]
#
# Safe by default: refuses to write into a database that already has tables, or a media
# directory that already has files. Recommended: restore into a NEW empty database, check it,
# then point DATABASE_URL at it and restart. Set RESTORE_FORCE=1 to overwrite in place.
set -eu

DB_FILE="${1:?usage: scripts/restore.sh <db.dump> [media.tar.gz]}"
MEDIA_FILE="${2:-}"
: "${DATABASE_URL:?DATABASE_URL must be set (the TARGET database)}"
MEDIA_DIR="${MEDIA_DIR:-./media}"
FORCE="${RESTORE_FORCE:-0}"

[ -f "$DB_FILE" ] || { echo "No such file: $DB_FILE" >&2; exit 1; }
pg_restore --list "$DB_FILE" >/dev/null

TABLES="$(psql "$DATABASE_URL" -tAc "select count(*) from information_schema.tables where table_schema = 'public'")"
if [ "$TABLES" != "0" ] && [ "$FORCE" != "1" ]; then
  echo "Target database already has $TABLES tables. Restore into a new empty database, or set RESTORE_FORCE=1 to replace it." >&2
  exit 1
fi

if [ "$FORCE" = "1" ]; then
  pg_restore --clean --if-exists --no-owner --no-privileges --exit-on-error --single-transaction --dbname="$DATABASE_URL" "$DB_FILE"
else
  pg_restore --no-owner --no-privileges --exit-on-error --single-transaction --dbname="$DATABASE_URL" "$DB_FILE"
fi
echo "Database restored from $DB_FILE"

if [ -n "$MEDIA_FILE" ]; then
  [ -f "$MEDIA_FILE" ] || { echo "No such file: $MEDIA_FILE" >&2; exit 1; }
  mkdir -p "$MEDIA_DIR"
  if [ -n "$(ls -A "$MEDIA_DIR" 2>/dev/null)" ] && [ "$FORCE" != "1" ]; then
    echo "Media directory $MEDIA_DIR is not empty. Use an empty directory or set RESTORE_FORCE=1." >&2
    exit 1
  fi
  tar -xzf "$MEDIA_FILE" -C "$MEDIA_DIR"
  echo "Media restored into $MEDIA_DIR"
fi
