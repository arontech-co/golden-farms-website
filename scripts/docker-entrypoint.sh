#!/bin/sh
# Golden Farms — container start-up.
# 1. Verify the persistent media directory is mounted and writable.
# 2. Apply pending database migrations (once, before any page is rendered).
# 3. Prerender CMS-driven pages against the live database (image was compiled without one).
# 4. Start the Next.js server.
set -eu

# The database comes from DATABASE_URI, or from POSTGRES_HOST/USER/DB/PASSWORD (see src/payload.config.ts).
[ -n "${DATABASE_URI:-}" ] || [ -n "${POSTGRES_PASSWORD:-}" ] || { echo "DATABASE_URI or POSTGRES_PASSWORD must be set" >&2; exit 1; }
: "${PAYLOAD_SECRET:?PAYLOAD_SECRET must be set}"
: "${NEXT_PUBLIC_SITE_URL:?NEXT_PUBLIC_SITE_URL must be set}"
MEDIA_DIR="${MEDIA_DIR:-/app/media}"
export NODE_OPTIONS="${NODE_OPTIONS:---no-deprecation}"

mkdir -p "$MEDIA_DIR"
probe="$MEDIA_DIR/.write-test-$$"
if ! (: >"$probe") 2>/dev/null; then
  echo "ERROR: media directory $MEDIA_DIR is not writable by uid $(id -u)." >&2
  echo "Fix the volume ownership, e.g.: docker run --rm -v golden-farms-media:/m alpine chown -R 1000:1000 /m" >&2
  exit 1
fi
rm -f "$probe"
if ! mountpoint -q "$MEDIA_DIR" 2>/dev/null && [ -z "${ALLOW_EPHEMERAL_MEDIA:-}" ]; then
  echo "WARNING: $MEDIA_DIR is not a mounted volume — uploads will be lost when the container is replaced." >&2
fi
echo "Media directory: $MEDIA_DIR ($(find "$MEDIA_DIR" -type f | wc -l | tr -d ' ') files)"

echo "Applying database migrations…"
npx payload migrate

echo "Prerendering pages…"
npx next build --experimental-build-mode=generate

echo "Starting server on port ${PORT:-3000}…"
exec npx next start --hostname "${HOSTNAME:-0.0.0.0}" --port "${PORT:-3000}"
