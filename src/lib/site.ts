import { brandAsset } from './brand-assets'

if (process.env.NODE_ENV === 'production' && !process.env.NEXT_PUBLIC_SITE_URL) {
  // Canonical URLs, the sitemap, Open Graph tags and structured data are all built from this.
  throw new Error('NEXT_PUBLIC_SITE_URL must be set for production builds (e.g. https://www.goldenfarmsgroup.com).')
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

export const absoluteUrl = (path = '/') => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`

/** Values used when Site Settings has not been filled in yet. Only confirmed brand facts live here. */
export const BRAND = {
  name: 'Golden Farms',
  tagline: 'Cultivating Tomorrow’s Harvest Today',
  established: 2025,
  emblem: brandAsset('/brand/golden-farms-emblem.png'),
  /** 192 px, pre-sharpened: for the small header/footer lockup. */
  emblemSmall: brandAsset('/brand/golden-farms-emblem-sm.webp'),
} as const

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Products', href: '/products' },
  { label: 'About Us', href: '/about' },
  { label: 'Supply Process', href: '/supply-process' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Contact Us', href: '/contact' },
] as const
