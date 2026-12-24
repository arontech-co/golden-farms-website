# Golden Farms — website

Marketing and enquiry website for **Golden Farms** (est. 2025) — supplier of corn silage, wheat straw and paddy straw.
*Cultivating Tomorrow’s Harvest Today.*

**Stack:** Next.js 16 (App Router, React 19, TypeScript) · Tailwind CSS v4 · Motion · Payload CMS 3 · PostgreSQL · Zod

---

## Quick start (local)

```bash
cp .env.example .env            # then set PAYLOAD_SECRET (openssl rand -hex 32)
npm install
npm run db:up                   # PostgreSQL 17 in Docker on 127.0.0.1:5433
npm run seed                    # products, gallery, page images, site settings
npm run dev                     # http://localhost:3000  (use `npx next dev -p 3100` if 3000 is busy)
```

Open **/admin** and create the first admin user (the first account registered becomes an admin — do this before
the site is public).

Optional, to test enquiry emails locally: `docker compose --profile mail up -d` (Mailpit), then add to `.env`
`SMTP_HOST=127.0.0.1`, `SMTP_PORT=1025`, `SMTP_SECURE=false`, `EMAIL_FROM_ADDRESS=website@example.com`,
`ENQUIRY_NOTIFICATION_EMAIL=you@example.com`. Read the mail at http://localhost:8025.

## Content management (Payload CMS — `/admin`)

| Area | What it controls |
| --- | --- |
| **Enquiries** | Every quote request / contact message, with its reference (`GF-00012`, searchable). Status: New → Contacted → Quotation Sent → Converted → Closed, plus private internal notes. Visible only to signed-in staff. |
| **Products** | Title, slug, descriptions, images, features, applications, specifications, packaging, storage notes, FAQs, SEO, published, display order. |
| **Gallery** | Photos with category (Corn Cultivation, Corn Silage, Wheat Straw, Paddy Straw, Harvesting, Farm Activities, Storage, Transportation), order and publish toggle. |
| **Testimonials** | Genuine customer feedback only. The homepage section appears automatically once one is published. |
| **Media** | All photographs, with alt text and credit/licence fields (credited images appear on `/image-credits`). |
| **Site Settings** | Company name, tagline, established year, contact people (name + phone, any number of them), WhatsApp number, email, business address, Google Maps link, latitude/longitude, hours, social links, footer text. Empty fields are hidden on the site. |
| **Page Images** | Hero/section photographs for every page. |
| **Content Transfer** | `/admin/content-transfer`: **Export Content** downloads one ZIP of products, gallery, testimonials, site settings, page images and every image they use; **Import Content** loads such a ZIP into another Golden Farms site (e.g. development → production). |

### Content Transfer
- The ZIP holds `manifest.json` (format `golden-farms-content` v1, export date, site URL, collections), one JSON file per
  collection/global under `collections/` and `globals/`, and the image files under `media/`.
- Import first checks the whole ZIP and shows what will be created, updated or skipped, with a warning when existing
  records will be overwritten; nothing is written until you confirm.
- Records are matched by **slug** (products), **filename** (images) or **ID** (gallery, testimonials). Matching records
  are updated, identical ones skipped, new ones created with their original ID when it is free. Nothing is ever deleted,
  so importing the same ZIP twice changes nothing.
- The import runs in one database transaction: if any record fails, all changes are rolled back and new image files removed.
- Enquiries and user accounts are never exported or imported. Any signed-in CMS user can use the page.

### Verified-only product data
Specifications, packaging options and storage notes each have a **“Verified — show on website”** checkbox. The seed
creates placeholder rows *unverified*, so nothing unconfirmed is published. When a value is confirmed, edit it and tick
the box.

## Before going live — business details to confirm

Confirmed and seeded (December 2026), all editable in **Site Settings → Contact details**:

- [x] **Contact people** — Ashwani `+91 78377 26220` and Armandeep Singh `+91 85910 60749` (tap-to-call on the contact
  page, footer, header menu and quote page; the first person is the number in the desktop header)
- [x] **Address** — Ghudda, District Bathinda, Punjab, India.
- [x] **Map location** — latitude `30.107359`, longitude `74.808434` (drives the embedded map, “Get Directions” and the
  search-engine geo data); Google Maps link `https://www.google.com/maps?q=30.107359,74.808434`

Still to confirm or complete:

- [ ] **WhatsApp** — every WhatsApp button uses `918591060749`. Neither contact number is assumed to be on WhatsApp;
  confirm which number should receive WhatsApp messages and change the *WhatsApp number* field if needed
- [ ] **Email** — not supplied (email links are hidden until set)
- [ ] **Social links** — not supplied (hidden until set)
- [ ] Business hours (optional)
- [ ] Product specifications / packaging / storage notes (tick *Verified* once confirmed)
- [ ] Replace temporary photographs with Golden Farms photography (Media / Page Images / Products / Gallery)
- [ ] Have the Privacy Policy and Terms reviewed by a legal adviser
- [ ] Set up SMTP and the notification address so new enquiries are emailed to the team (docs/DEPLOYMENT.md §6)
- [ ] Production checklist in [docs/DEPLOYMENT.md §12](docs/DEPLOYMENT.md#12-security-checklist)

## Photography

Temporary photographs are openly licensed images from Wikimedia Commons (CC BY / CC BY-SA / public domain), stored in
`src/seed/images/` with attribution in `src/seed/image-credits.json`. Credits are shown in the gallery lightbox and on
`/image-credits`. To re-download missing originals: `node scripts/fetch-seed-images.mjs <candidates.json>`.

## Lead capture, notifications & security

- Quote and contact forms post to a **server action** (`src/actions/submit-enquiry.ts`), validated on the server with
  **Zod** (`src/lib/enquiry-schema.ts`). Free text is stripped of control characters and angle brackets.
- Each enquiry gets a reference (`GF-00012`), shown to the customer and stored on the record.
- **Email notification** (`src/lib/notifications/enquiry.ts`): the team gets an email with the reference, customer
  details, product and quantity, plus a link to the enquiry in the admin panel. It is sent *after* the customer's
  confirmation, so an SMTP failure is logged and never loses or blocks an enquiry. Configure it with the `SMTP_*`,
  `EMAIL_FROM_*` and `ENQUIRY_NOTIFICATION_EMAIL` variables (see `.env.example` and
  [docs/DEPLOYMENT.md §6](docs/DEPLOYMENT.md#6-email-notifications-smtp)). WhatsApp notifications are a separate,
  not-yet-built channel.
- **Spam protection:** a honeypot field, a minimum fill time, and a per-IP rate limit (5 per 10 minutes, in memory —
  single instance). The client IP comes from `X-Real-IP`, set by the reverse proxy.
- **Access control:** the public API can't read, create or change enquiries or users. Content is read-only to the
  public, and unpublished products, gallery items and testimonials are hidden. GraphQL is disabled. Admin sessions
  are HttpOnly, Secure (in production) and SameSite=Lax cookies; CSRF/CORS only allow `NEXT_PUBLIC_SITE_URL`.
  Accounts lock for 15 minutes after 5 failed logins.
- **Uploads:** JPEG, PNG, WebP and AVIF only (SVG is refused), up to 15 MB, signed-in staff only.
- **Headers:** Content-Security-Policy, HSTS (production), `X-Frame-Options`, `nosniff`, Referrer-Policy,
  Permissions-Policy and Cross-Origin-Opener-Policy. The CSP allows exactly one third-party frame, the Google Maps
  embed on the contact page (`frame-src https://www.google.com https://maps.google.com`).
- **Health check:** `/healthz` returns 200 when the database is reachable and 503 when it isn't. It exposes no data.

## SEO

Per-page titles/descriptions/canonicals, Open Graph + Twitter cards (`public/og-image.jpg`), `sitemap.xml`,
`robots.txt`, Organization, Product, BreadcrumbList and FAQPage structured data. Set `NEXT_PUBLIC_SITE_URL` to the
production domain (e.g. `https://www.goldenfarmsgroup.com`).

## Production deployment

The full runbook is in **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)**: environment variables, PostgreSQL setup,
migrations, build/start, first admin account, nginx/HTTPS, SMTP, media storage, backups, restore, updates and
rollback. In short:

```bash
npm ci
npm run migrate && npm run migrate:status   # fresh, dedicated production database
npm run seed                                # first deploy; never overwrites CMS edits
npm run build && npm start
```

> Never point production at a database used with `npm run dev`. Development "push" mode changes the schema directly,
> and migrations then stop on an interactive prompt. Use a fresh database and migrations.

After changing collections run `npm run generate:types` and `npm run migrate:create <name>`, and commit the migration.

## Docker / Coolify deployment and persistent media storage

### Storage architecture

| What | Where it lives | Persisted by |
| --- | --- | --- |
| Uploaded images and their generated sizes (e.g. `photo.jpg`, `photo-480x320.jpg`) | `/app/media` inside the app container (Payload `staticDir`, set by `MEDIA_DIR=/app/media`) | Docker named volume **`golden-farms-media`** |
| Media records (filename, alt text, size, credit), products, pages, enquiries, users | PostgreSQL | Docker named volume **`golden-farms-db`** |
| Application code | The image built from `Dockerfile` | Rebuilt on every deploy; holds no uploads |

- Payload writes every upload to `MEDIA_DIR` and serves it at `/api/media/file/<filename>`. The database stores only
  the filename, so a media record resolves as long as the file with that name is in the volume.
- The image creates `/app/media` owned by the `node` user (uid 1000), and the container runs as that user. When Docker
  first creates the empty `golden-farms-media` volume, it copies that ownership, so uploads work with no manual
  `chown`.
- On every start, `scripts/docker-entrypoint.sh` runs these steps in order:
  1. Checks that `/app/media` is writable, and stops with a clear error if it is not.
  2. Warns if `/app/media` is not a mounted volume.
  3. Logs the media file count.
  4. Applies database migrations.
  5. Prerenders pages.
  6. Starts the server.
- Uploads are never baked into the image or committed to Git (`/media` is in `.gitignore` and `.dockerignore`).
- Docker creates both volumes automatically on the first `up`/deploy. Rebuilding the image, recreating or replacing
  containers, and redeploying all leave the volumes and their files untouched.
- Volume persistence is **not a backup**. Losing the server or deleting the volume loses the files. Use the backup
  commands below.

> **Never run `docker compose down -v`** (or "delete volumes" in Coolify) on production. `-v` deletes
> `golden-farms-media` and `golden-farms-db`. A plain `docker compose down` keeps them.

### Deploy with Docker Compose (any server)

```bash
# .env.production: keep it out of Git, chmod 600
NEXT_PUBLIC_SITE_URL=https://www.example.com      # your real domain; it is compiled into the build
PAYLOAD_SECRET=<openssl rand -hex 32>
POSTGRES_PASSWORD=<openssl rand -hex 24>
# Optional: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM_ADDRESS, ENQUIRY_NOTIFICATION_EMAIL,
#           TRUSTED_PROXY_HOPS (default 1), DATABASE_POOL_MAX (default 10)

docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
docker compose -f docker-compose.prod.yml --env-file .env.production logs -f app   # wait for "Ready"
docker compose -f docker-compose.prod.yml --env-file .env.production exec app npm run seed   # first deploy only
```

Then open `/admin` and create the first admin account. The app listens on port 3000 inside the compose network.
Put your HTTPS reverse proxy in front of it. Updates use the same `up -d --build` command, and the volumes are reused.

### Deploy on Coolify

1. **New Resource → Public/Private Repository**, choose this repo and branch, and set **Build Pack** to
   **Docker Compose**.
2. Set **Docker Compose Location** to `/docker-compose.prod.yml`.
3. Under **Environment Variables**, add `NEXT_PUBLIC_SITE_URL`, `PAYLOAD_SECRET` and `POSTGRES_PASSWORD`, plus the
   optional SMTP variables. No database URL is needed: the app connects to the stack's `postgres` service
   with `POSTGRES_PASSWORD`. Tick **Build Variable** on `NEXT_PUBLIC_SITE_URL`, because it is needed at build time.
   Keep `TRUSTED_PROXY_HOPS=1`, since Coolify's proxy is the single hop in front of the app.
4. Set the **Domain** on the `app` service, e.g. `https://www.example.com:3000`. The `:3000` tells Coolify's proxy
   which container port to route to. Do not expose `postgres`.
5. Click **Deploy**. Coolify creates both volumes on the first deploy. Under **Persistent Storage** they appear as
   `<resource-uuid>_golden-farms-media` and `<resource-uuid>_golden-farms-db`. Coolify adds that prefix, and it stays
   the same on every redeploy. These mounts are defined in the compose file, so they are read-only in the UI.
6. First deploy only: open **Terminal**, select the `app` container, and run `npm run seed`. Then create the admin
   account at `/admin`.
7. Later deploys (a push or **Redeploy**) rebuild the image and recreate the containers, and the volumes are reattached.
   **Do not** tick "delete volumes" if you ever delete the resource. **Do not** rename the volumes in the compose file:
   a new name means a new empty volume, and Docker does not move the data.

### Backup

Find the real volume names first. They are plain on Docker Compose and UUID-prefixed on Coolify:

```bash
docker volume ls | grep golden-farms
MEDIA_VOL=golden-farms-media        # on Coolify: <resource-uuid>_golden-farms-media
PG=$(docker ps -qf name=postgres)   # the postgres container; on Coolify the name is postgres-<resource-uuid>
mkdir -p backups && TS=$(date -u +%Y%m%dT%H%M%SZ)

# Media: read-only mount, so the backup can never modify uploads
docker run --rm -v "$MEDIA_VOL":/vol:ro -v "$PWD/backups":/backup alpine \
  tar czf "/backup/goldenfarms-media-$TS.tar.gz" -C /vol .

# Database (custom format)
docker exec "$PG" pg_dump -U goldenfarms -Fc goldenfarms > "backups/goldenfarms-db-$TS.dump"
```

Back up both at the same time. Media records in the database and files in the volume must match. Copy `backups/` off
the server.

### Restore

```bash
# 1. Stop the app, so nothing writes during the restore (on Coolify: stop the app container)
docker compose -f docker-compose.prod.yml --env-file .env.production stop app

# 2. Media: extracts only into an EMPTY volume and refuses otherwise, so existing files are never overwritten
docker run --rm -v "$MEDIA_VOL":/vol -v "$PWD/backups":/backup:ro alpine sh -c '
  [ -z "$(ls -A /vol)" ] || { echo "REFUSING: volume is not empty"; exit 1; }
  tar xzf /backup/goldenfarms-media-<TS>.tar.gz -C /vol && chown -R 1000:1000 /vol'

# 3. Database: replaces the current contents. Take a fresh dump first if anything in it matters
docker exec -i "$PG" pg_restore -U goldenfarms -d goldenfarms --clean --if-exists --no-owner \
  < backups/goldenfarms-db-<TS>.dump

# 4. Start the app again
docker compose -f docker-compose.prod.yml --env-file .env.production start app
```

To restore media onto a server whose volume already has files, create a new volume
(`docker volume create golden-farms-media-restore`), restore into that, and compare it with the live one. Then swap or
merge it with the copy procedure below.

### Moving existing uploads into the volume (one-off migration)

Use this if uploads already exist elsewhere, e.g. `./media` from a non-Docker install or `/srv/goldenfarms/media`.
Copy them **before** the first production deploy, or with the app stopped. The source is mounted read-only. A file
that already exists in the volume is skipped, never overwritten:

```bash
SRC=/srv/goldenfarms/media           # existing upload folder (absolute path)
docker volume create "$MEDIA_VOL"    # no-op if it already exists
docker run --rm -v "$SRC":/src:ro -v "$MEDIA_VOL":/vol alpine sh -c '
  for f in /src/* /src/.[!.]*; do
    [ -f "$f" ] || continue; n=$(basename "$f")
    if [ -e "/vol/$n" ]; then echo "skip (exists): $n"; else cp -p "$f" "/vol/$n" && echo "copied: $n"; fi
  done
  chown -R 1000:1000 /vol
  echo "files in volume: $(find /vol -type f | wc -l)"'
```

Compare the final count with `find "$SRC" -type f | wc -l`, and keep the source folder until the site is verified.
The files only resolve if the database being used holds the matching media records. Migrate them together, e.g.
`pg_dump` from the old database and `pg_restore` as above.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run typecheck` / `lint` | TypeScript / ESLint |
| `npm run seed` | Adds missing starter content; never overwrites CMS edits (`SEED_OVERWRITE=true` resets — dev only) |
| `npm run migrate` / `migrate:status` / `migrate:create <name>` | Database migrations |
| `scripts/backup.sh [dir]` / `scripts/restore.sh <dump> [media.tar.gz]` | Database + media backup and restore (see docs/DEPLOYMENT.md) |
| `npm run generate:types` | Regenerate `src/payload-types.ts` |
| `node scripts/brand-assets.mjs brand/golden-farms-logo-2025.png public/brand` | Regenerate transparent emblem + icons from the logo |
| `node scripts/og-image.mjs` | Regenerate the social sharing image |

## Brand

Official assets live in `brand/` (original logo, the 2025 logo `golden-farms-logo-2025.png` — the original with only the
year changed — and the visiting card, with its 2025 version `golden-farms-visiting-card-2025.png`) and `public/brand/` (transparent circular emblem,
icons, and `golden-farms-emblem-sm.webp`, a 192 px sharpened emblem for the header/footer). The emblem is never redrawn — only masked to its circle. Palette: Harvest Gold `#D9AD35`, Deep Brown
`#58300F`, Warm Ivory `#F8F4E9`, Soft Gold `#EACB78`, Charcoal Brown `#302419`, White. Typography: Cormorant
Garamond (headings) + Manrope (body).
