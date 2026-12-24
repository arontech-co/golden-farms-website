import type { Metadata } from 'next'

import { BRAND } from './site'
import { brandAsset } from './brand-assets'

const DEFAULT_OG = {
  url: brandAsset('/og-image.jpg'),
  width: 1200,
  height: 630,
  alt: 'Golden Farms — Cultivating Tomorrow’s Harvest Today',
}

type Args = {
  title: string
  description: string
  path: string
  absoluteTitle?: boolean
  image?: { url: string; width?: number; height?: number; alt?: string }
}

/**
 * Builds complete page metadata. Next.js replaces (rather than merges) nested openGraph objects,
 * so every page sets the full Open Graph + Twitter block here.
 */
export function pageMetadata({ title, description, path, absoluteTitle, image }: Args): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${BRAND.name}`
  const og = image ?? DEFAULT_OG
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: BRAND.name,
      locale: 'en_IN',
      url: path,
      title: fullTitle,
      description,
      images: [og],
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [og.url] },
  }
}
