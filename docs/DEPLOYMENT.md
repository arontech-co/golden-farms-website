# Golden Farms — production deployment runbook

This guide assumes a Linux server (VPS) running **Node.js 20.9+ (22 LTS recommended)**, **PostgreSQL 17**, and
**nginx** as an HTTPS reverse proxy. A managed PostgreSQL service works the same way: only `DATABASE_URL` changes.

The app is a single Next.js process (`next start`) that also serves the Payload CMS admin at `/admin`.
Run **one** instance: the enquiry rate limiter is in memory and uploaded media is on local disk.

---

## 1. Environment variables

Set these in the server environment (systemd `EnvironmentFile`, hosting dashboard or secrets manager). Never commit
them. `.env.example` documents each one.

| Variable | Required | Example / notes |
| --- | --- | --- |
| `DATABASE_URL` | yes | `postgres://goldenfarms:<password>@127.0.0.1:5432/goldenfarms_prod`. Add `?sslmode=require` for a managed database. |
| `PAYLOAD_SECRET` | yes | `openssl rand -hex 32`. Changing it signs every admin out. |
| `NEXT_PUBLIC_SITE_URL` | yes | `https://www.goldenfarmsgroup.com`. No trailing slash. Read at **build time**: rebuild after changing it. |
| `NODE_ENV` | yes | `production` |
| `MEDIA_DIR` | recommended | `/srv/goldenfarms/media`. Absolute path on persistent disk for uploaded images. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | for email | Your mail provider's SMTP settings (see §6). |
| `EMAIL_FROM_ADDRESS`, `EMAIL_FROM_NAME` | for email | `website@goldenfarmsgroup.com`, `Golden Farms Website` |
| `ENQUIRY_NOTIFICATION_EMAIL` | for email | Who receives new-enquiry emails (comma-separated). Falls back to the email in Site Settings. |
| `DATABASE_POOL_MAX` | optional | Default `10`. |
| `TRUSTED_PROXY_HOPS` | optional | Default `1`. Only used when the proxy doesn't set `X-Real-IP`. |

The build fails if `NEXT_PUBLIC_SITE_URL` is missing, so development URLs cannot leak into production metadata.

## 2. PostgreSQL setup (first time)

Production must use a **fresh, dedicated database**. Never reuse a database that `npm run dev` has touched: dev mode
pushes the schema directly, and migrations will then stop on an interactive prompt.

```bash
sudo -u postgres psql <<'SQL'
CREATE ROLE goldenfarms LOGIN PASSWORD '<strong-password>';
CREATE DATABASE goldenfarms_prod OWNER goldenfarms;
SQL
```

Keep PostgreSQL private. Bind it to `127.0.0.1` or a private network (`listen_addresses` in `postgresql.conf`), and
never open port 5432 to the internet.

## 3. First deployment

```bash
# 1. Code + dependencies
git clone <repo> /srv/goldenfarms/app && cd /srv/goldenfarms/app
npm ci

# 2. Environment (example: systemd EnvironmentFile, readable by the app user only)
sudo install -m 600 -o goldenfarms /dev/null /etc/goldenfarms.env   # then fill it in (see §1)
set -a; . /etc/goldenfarms.env; set +a

# 3. Media directory on persistent disk
sudo mkdir -p /srv/goldenfarms/media && sudo chown goldenfarms: /srv/goldenfarms/media

# 4. Database schema: apply the committed migrations
npm run migrate
npm run migrate:status          # every migration should show "Ran: Yes"

# 5. Initial content (products, gallery, photographs, site settings). Safe to re-run:
#    it only ADDS missing items and never overwrites anything edited in the CMS.
npm run seed

# 6. Build and start
npm run build
npm start -- -p 3000            # behind nginx (see §5); use systemd to keep it running
```

### Create the first admin account

Right after the first start, before announcing the site, open `https://www.goldenfarmsgroup.com/admin`. Payload shows
a **Create first user** screen. Use a real business email and a long, unique password. The screen disappears once
one account exists. Public self-registration is impossible: further accounts can only be added by a signed-in admin
under **Administration → Users**. Accounts lock for 15 minutes after 5 failed logins.

## 4. Process manager (systemd example)

`/etc/systemd/system/goldenfarms.service`:

```ini
[Unit]
Description=Golden Farms website
After=network.target postgresql.service

[Service]
User=goldenfarms
WorkingDirectory=/srv/goldenfarms/app
EnvironmentFile=/etc/goldenfarms.env
ExecStart=/usr/bin/npm start -- -p 3000
Restart=always
# Lets Next.js finish requests and pending notification emails on shutdown
KillSignal=SIGTERM
TimeoutStopSec=30

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload && sudo systemctl enable --now goldenfarms
curl -fsS http://127.0.0.1:3000/healthz      # {"status":"ok"} — 503 if the database is unreachable
```

Point your uptime monitor at `https://www.goldenfarmsgroup.com/healthz`.

## 5. HTTPS reverse proxy (nginx example)

HTTPS is required: admin session cookies are `Secure`, and the app sends HSTS. Get a certificate with Let's Encrypt
(`certbot --nginx`).

```nginx
server {
    listen 80;
    server_name goldenfarmsgroup.com www.goldenfarmsgroup.com;
    return 301 https://www.goldenfarmsgroup.com$request_uri;
}

server {
    listen 443 ssl http2;
    server_name www.goldenfarmsgroup.com;
    # ssl_certificate / ssl_certificate_key managed by certbot

    client_max_body_size 16m;            # CMS uploads are limited to 15 MB

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;                     # used by the enquiry rate limiter
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

`X-Real-IP` must be set by the proxy. Without it every visitor shares one rate-limit bucket.

## 6. Email notifications (SMTP)

Each new enquiry sends one email to `ENQUIRY_NOTIFICATION_EMAIL`, or to the email in Site Settings if that variable is
unset. The email includes the reference (e.g. `GF-00012`), customer details, product, quantity, delivery details, the
message and a link to the enquiry in the admin panel. If the customer gave an email, **Reply** goes straight to them.

- The email is sent **after** the customer gets their confirmation. If SMTP fails, the enquiry is still saved, the
  customer still sees success, and the server logs `[enquiry] notification email failed`. Check `/admin` regularly
  anyway.
- Without `SMTP_HOST` and `EMAIL_FROM_ADDRESS`, notifications are skipped and a warning is logged.
- Typical settings:
  - **Google Workspace:** `smtp.gmail.com`, port `587`, `SMTP_SECURE=false`, with an app password.
  - **Zoho Mail (India):** `smtp.zoho.in`, port `465`, `SMTP_SECURE=true`.
  - **Transactional providers** (Brevo, Postmark, Amazon SES): use the host, port and credentials they give you.
- Use a sender address on your own domain and add the provider's SPF/DKIM DNS records, or the mail lands in spam.
- Local testing: `docker compose --profile mail up -d` starts Mailpit. Set `SMTP_HOST=127.0.0.1`, `SMTP_PORT=1025`,
  `SMTP_SECURE=false` and read the mail at http://localhost:8025.

WhatsApp notifications are not built yet. They need the WhatsApp Business (Cloud) API and an approved message
template. Add them as a second channel in `src/lib/notifications/enquiry.ts`, with their own environment variables.

## 7. Media storage

Uploaded images are written to `MEDIA_DIR` (default `./media` in the app folder). That directory must:

- live on persistent disk that survives redeploys (keep it **outside** the app checkout);
- be included in backups (§8);
- be writable by the app user.

**Docker / Coolify:** `docker-compose.prod.yml` sets `MEDIA_DIR=/app/media` and mounts the named volume
`golden-farms-media` there. The volume is created automatically, owned by the container's `node` user (uid 1000), and
kept across rebuilds and redeploys. The README section "Docker / Coolify deployment and persistent media storage" has
the volume backup, restore and one-off migration commands.

For serverless or multi-instance hosting, switch to a Payload storage adapter (`@payloadcms/storage-s3`, an
S3-compatible bucket). That's a code change plus a one-off copy of existing files.

## 8. Backups

`scripts/backup.sh` writes a compressed database dump and a media archive with owner-only permissions:

```bash
set -a; . /etc/goldenfarms.env; set +a
scripts/backup.sh /srv/goldenfarms/backups
# → goldenfarms-db-<UTC time>.dump  and  goldenfarms-media-<UTC time>.tar.gz
```

Schedule it daily (`crontab -e` for the app user):

```cron
30 2 * * * set -a; . /etc/goldenfarms.env; set +a; BACKUP_KEEP_DAYS=30 /srv/goldenfarms/app/scripts/backup.sh /srv/goldenfarms/backups >> /var/log/goldenfarms-backup.log 2>&1
```

- `pg_dump` must be the same or a newer major version than the server (PostgreSQL 17).
- Copy backups **off the server** (object storage or another machine). A backup on the same disk doesn't survive
  losing that disk.
- Backups contain customer enquiries (personal data). Store them encrypted and restrict access.
- Always take a backup before deploying a release that includes a new migration.

## 9. Restore

`scripts/restore.sh` refuses to overwrite a database that already has tables, or a media folder that already has
files, unless you set `RESTORE_FORCE=1`. The safest procedure restores into a **new** database, checks it, then
switches over:

```bash
# 1. New empty database
sudo -u postgres createdb -O goldenfarms goldenfarms_restore

# 2. Restore database + media into new locations
DATABASE_URL=postgres://goldenfarms:<pw>@127.0.0.1:5432/goldenfarms_restore \
MEDIA_DIR=/srv/goldenfarms/media-restore \
  scripts/restore.sh /srv/goldenfarms/backups/goldenfarms-db-<time>.dump \
                     /srv/goldenfarms/backups/goldenfarms-media-<time>.tar.gz

# 3. Point the app at the restored copy and restart
#    (edit DATABASE_URL and MEDIA_DIR in /etc/goldenfarms.env)
sudo systemctl restart goldenfarms
curl -fsS https://www.goldenfarmsgroup.com/healthz
```

Keep the old database until the restored site has been checked, then drop it. To overwrite in place instead (for
example, in an emergency), stop the app and run the same command against the live database with `RESTORE_FORCE=1`.

This procedure was tested end to end: backup, restore into a new database, then record counts, migrations and all
media files compared identical.

## 10. Deploying an update

```bash
cd /srv/goldenfarms/app
set -a; . /etc/goldenfarms.env; set +a
scripts/backup.sh /srv/goldenfarms/backups      # always, before changes
git fetch && git checkout <release-tag>
npm ci
npm run migrate                                 # applies new migrations (no-op if none)
npm run build
sudo systemctl restart goldenfarms
curl -fsS http://127.0.0.1:3000/healthz
```

The site keeps serving its cached pages while the build runs. Migrations also run automatically on startup in
production (`prodMigrations`), but running `npm run migrate` first surfaces any problem before the restart.

**Developers changing the schema:** edit the collection, run `npm run generate:types`, then
`npm run migrate:create <name>`. Commit the generated files in `src/migrations/` and test them against a scratch copy
of production before releasing.

## 11. Rollback

- **Code only (no new migration in the release):** `git checkout <previous-tag> && npm ci && npm run build && sudo systemctl restart goldenfarms`.
- **Release included a migration:** prefer restoring the backup taken just before the deploy (§9), then deploy the
  previous tag. Every migration also has a `down` step (`npm run payload -- migrate:down`), but rolling back a schema
  change on live data should be a deliberate, tested decision.
- Enquiries received between the deploy and the rollback exist only in the newer database. Export them from
  `/admin` first, or copy the rows across, before discarding it.

## 12. Security checklist

- [ ] HTTPS only, with HTTP redirected; the app sends HSTS, CSP, `X-Frame-Options`, `nosniff`, Referrer-Policy and
  Permissions-Policy headers.
- [ ] PostgreSQL not reachable from the internet; a strong, unique database password.
- [ ] `PAYLOAD_SECRET` is 64 hex characters and stored only in the server environment.
- [ ] `/etc/goldenfarms.env` has mode `600`.
- [ ] Admin accounts use unique passwords. Remove accounts of people who leave.
- [ ] Daily off-server backups are running, and a test restore has been done.
- [ ] Notification email arrives (submit a test enquiry after launch, then delete it in `/admin`).
- [ ] Operating system, Node.js and dependencies kept patched (`npm audit`, `npm outdated`).
