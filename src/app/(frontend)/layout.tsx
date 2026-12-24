import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Manrope } from 'next/font/google'
import type { ReactNode } from 'react'

import { Footer } from '@/components/layout/Footer'
import { Header, type NavProduct } from '@/components/layout/Header'
import { WhatsAppFloat } from '@/components/layout/WhatsAppFloat'
import { MotionProvider } from '@/components/layout/MotionProvider'
import { JsonLd } from '@/components/ui/JsonLd'
import { toImage } from '@/lib/media'
import { getProducts, getSiteSettings } from '@/lib/payload'
import { organizationSchema } from '@/lib/schema'
import { BRAND, SITE_URL } from '@/lib/site'
import { brandAsset } from '@/lib/brand-assets'
import { contactPeople } from '@/lib/contact'

import './globals.css'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
})

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Golden Farms — Corn Silage, Wheat Straw & Paddy Straw Supplier',
    template: '%s | Golden Farms',
  },
  description:
    'Golden Farms supplies corn silage, wheat straw and paddy straw for dairy farms, livestock businesses and agricultural buyers. Bulk supply enquiries welcome.',
  applicationName: BRAND.name,
  openGraph: {
    type: 'website',
    siteName: BRAND.name,
    locale: 'en_IN',
    images: [{ url: brandAsset('/og-image.jpg'), width: 1200, height: 630, alt: 'Golden Farms — Cultivating Tomorrow’s Harvest Today' }],
  },
  twitter: { card: 'summary_large_image', images: [brandAsset('/og-image.jpg')] },
  icons: {
    icon: [
      { url: brandAsset('/brand/icon-64.png'), sizes: '64x64', type: 'image/png' },
      { url: brandAsset('/brand/icon-192.png'), sizes: '192x192', type: 'image/png' },
    ],
    apple: brandAsset('/brand/apple-icon.png'),
  },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  themeColor: '#302419',
  width: 'device-width',
  initialScale: 1,
}

export default async function FrontendLayout({ children }: { children: ReactNode }) {
  const [settings, products] = await Promise.all([getSiteSettings(), getProducts()])

  const navProducts: NavProduct[] = products.map((p) => ({
    slug: p.slug,
    title: p.title,
    categoryLabel: p.categoryLabel,
    shortDescription: p.shortDescription,
    image: toImage(p.featuredImage, p.title),
  }))
  const productLinks = products.map((p) => ({ slug: p.slug, title: p.title }))

  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${cormorant.variable} ${manrope.variable}`}>
      <body>
        <MotionProvider>
          <Header products={navProducts} contacts={contactPeople(settings)} />
          <main id="main">{children}</main>
          <Footer settings={settings} products={productLinks} />
          {settings.whatsapp && <WhatsAppFloat number={settings.whatsapp} products={productLinks} />}
        </MotionProvider>
        <JsonLd data={organizationSchema(settings)} />
      </body>
    </html>
  )
}
