import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Products } from './collections/Products'
import { Enquiries } from './collections/Enquiries'
import { Gallery } from './collections/Gallery'
import { Testimonials } from './collections/Testimonials'
import { SiteSettings } from './globals/SiteSettings'
import { PageImages } from './globals/PageImages'
import { migrations } from './migrations'
import { smtpConfig } from './lib/email-config'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

if (!process.env.PAYLOAD_SECRET) {
  throw new Error('PAYLOAD_SECRET is not set. Copy .env.example to .env and fill it in.')
}
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.')
}

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '')
const smtp = smtpConfig()

export default buildConfig({
  serverURL: siteUrl || undefined,
  // Only the site's own origin may make credentialed requests to the CMS API.
  cors: siteUrl ? [siteUrl] : [],
  csrf: siteUrl ? [siteUrl] : [],
  admin: {
    user: Users.slug,
    // Built-in avatar: the default Gravatar would send a hash of each admin's email to a third party.
    avatar: 'default',
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' — Golden Farms Admin',
      icons: [{ rel: 'icon', type: 'image/png', url: '/brand/icon-64.png' }],
    },
    components: {
      graphics: {
        Logo: '/components/admin/AdminLogo#AdminLogo',
        Icon: '/components/admin/AdminIcon#AdminIcon',
      },
    },
  },
  collections: [Enquiries, Products, Gallery, Testimonials, Media, Users],
  globals: [SiteSettings, PageImages],
  secret: process.env.PAYLOAD_SECRET,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL,
      max: Number(process.env.DATABASE_POOL_MAX) || 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    },
    // Development pushes the schema automatically. Production never pushes: it applies
    // these committed migrations on startup (and `npm run migrate` applies them explicitly).
    prodMigrations: migrations,
  }),
  // Outgoing email (new-enquiry notifications). Without SMTP settings no adapter is
  // configured and notifications are skipped — enquiries are still saved.
  ...(smtp
    ? {
        email: nodemailerAdapter({
          defaultFromAddress: smtp.fromAddress,
          defaultFromName: smtp.fromName,
          transportOptions: {
            host: smtp.host,
            port: smtp.port,
            secure: smtp.secure,
            auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
          },
        }),
      }
    : {}),
  upload: {
    limits: { fileSize: 15 * 1024 * 1024 },
  },
  // The site and admin panel use the REST and Local APIs only.
  graphQL: {
    disable: true,
  },
  sharp,
  plugins: [],
})
