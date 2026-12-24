#!/bin/sh
# Golden Farms — backup the PostgreSQL database and uploaded media.
#
# Usage:   DATABASE_URI=postgres://... MEDIA_DIR=/srv/goldenfarms/media scripts/backup.sh [output-dir]
# Output:  <output-dir>/goldenfarms-db-<UTC timestamp>.dump        (pg_dump custom format)
#          <output-dir>/goldenfarms-media-<UTC timestamp>.tar.gz   (uploaded files)
# Optional: BACKUP_KEEP_DAYS=30 deletes this script's backups older than N days (off unless set).
# Requires pg_dump of the same or newer major version as the server (PostgreSQL 17).
set -eu

OUT_DIR="${1:-./backups}"
: "${DATABASE_URI:?DATABASE_URI must be set}"
MEDIA_DIR="${MEDIA_DIR:-./media}"
STAMP="$(date -u +%Y%m%d-%H%M%S)"

umask 077 # backups contain customer enquiries — owner-only permissions
mkdir -p "$OUT_DIR"

DB_FILE="$OUT_DIR/goldenfarms-db-$STAMP.dump"
pg_dump --format=custom --no-owner --no-privileges --dbname="$DATABASE_URI" --file="$DB_FILE"
pg_restore --list "$DB_FILE" >/dev/null # fails if the archive is unreadable
echo "Database backup: $DB_FILE"

if [ -d "$MEDIA_DIR" ]; then
  MEDIA_FILE="$OUT_DIR/goldenfarms-media-$STAMP.tar.gz"
  tar -czf "$MEDIA_FILE" -C "$MEDIA_DIR" .
  echo "Media backup:    $MEDIA_FILE"
else
  echo "Media directory '$MEDIA_DIR' not found — media not backed up" >&2
fi

if [ -n "${BACKUP_KEEP_DAYS:-}" ]; then
  find "$OUT_DIR" -type f -name 'goldenfarms-*' -mtime +"$BACKUP_KEEP_DAYS" -print -delete
fi
