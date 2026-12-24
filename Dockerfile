# syntax=docker/dockerfile:1
# Golden Farms — production image (Next.js 16 + Payload CMS 3).
#
# The image is compiled WITHOUT a database: `next build --experimental-build-mode=compile`.
# Pages that read CMS content are prerendered when the container starts
# (scripts/docker-entrypoint.sh), after database migrations have run. This lets build
# platforms such as Coolify build the image without network access to PostgreSQL.
#
# Uploaded media is NOT part of the image. It is written to /app/media (MEDIA_DIR), which
# must be a persistent volume — see docker-compose.prod.yml (volume `golden-farms-media`).

FROM node:24-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# ── Dependencies ─────────────────────────────────────────────────────────────
FROM base AS deps
COPY package.json package-lock.json .npmrc ./
RUN npm ci --no-audit --no-fund

# ── Compile ──────────────────────────────────────────────────────────────────
FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Public site URL is inlined into the client bundle, so it is required at build time.
ARG NEXT_PUBLIC_SITE_URL
RUN test -n "$NEXT_PUBLIC_SITE_URL" || (echo "Build argument NEXT_PUBLIC_SITE_URL is required" >&2; exit 1)
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NODE_ENV=production
# Placeholders only satisfy config validation during compilation; no database is contacted
# and no secret is stored in the image (real values are supplied at runtime).
RUN PAYLOAD_SECRET=compile-only-placeholder \
    DATABASE_URI=postgresql://compile:compile@127.0.0.1:1/compile \
    NODE_OPTIONS="--no-deprecation --max-old-space-size=4096" \
    npx next build --experimental-build-mode=compile

# ── Runtime ──────────────────────────────────────────────────────────────────
FROM base AS runtime
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    MEDIA_DIR=/app/media
# Runs as the unprivileged `node` user (uid/gid 1000) from the official image.
COPY --from=build --chown=node:node /app ./
# Create the upload directory owned by `node`. When an EMPTY named volume is first mounted
# here, Docker copies this ownership into the volume, so uploads are writable without root.
RUN mkdir -p /app/media && chown node:node /app/media && chmod 0755 /app/media \
    && chmod 0755 /app/scripts/docker-entrypoint.sh
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=240s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["/app/scripts/docker-entrypoint.sh"]
