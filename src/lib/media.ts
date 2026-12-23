import type { Media } from '@/payload-types'

import { SITE_URL } from './site'

export type ImageData = {
  src: string
  alt: string
  width: number
  height: number
  focal: string
}

/** Normalise a Payload upload field into props for next/image. Returns null if not populated. */
export function toImage(media: number | Media | null | undefined, fallbackAlt = ''): ImageData | null {
  if (!media || typeof media === 'number' || !media.url) return null
  // Payload returns absolute URLs when serverURL is set; serve our own files as local paths so
  // next/image optimises them. It also appends a cache-busting query, which Next 16 rejects on local images.
  let src = media.url.split('?')[0]
  if (src.startsWith(SITE_URL)) src = src.slice(SITE_URL.length) || '/'
  return {
    src,
    alt: media.alt || fallbackAlt,
    width: media.width ?? 1600,
    height: media.height ?? 1067,
    focal: `${media.focalX ?? 50}% ${media.focalY ?? 50}%`,
  }
}
