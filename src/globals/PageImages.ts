import type { Field, GlobalConfig } from 'payload'

import { isAuthenticated } from '@/lib/access'
import { revalidateGlobal } from '@/hooks/revalidate'

const img = (name: string, label: string, description?: string): Field => ({
  name,
  label,
  type: 'upload',
  relationTo: 'media',
  admin: description ? { description } : undefined,
})

export const PAGE_IMAGE_KEYS = [
  'homeHero',
  'homeAbout',
  'homeApplications',
  'productsHero',
  'aboutHero',
  'aboutStory',
  'processHero',
  'galleryHero',
  'contactHero',
  'quoteHero',
  'legalHero',
] as const

export const PageImages: GlobalConfig = {
  slug: 'page-images',
  label: 'Page Images',
  admin: {
    group: 'Content',
    description: 'Large photographs used in page headers and homepage sections. Swap in Golden Farms photography here.',
  },
  access: { read: () => true, update: isAuthenticated },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Homepage',
          fields: [
            img('homeHero', 'Hero (full-screen)', 'Wide landscape photograph, at least 2400px wide.'),
            img('homeAbout', 'About section'),
            img('homeApplications', 'Applications section'),
          ],
        },
        {
          label: 'Other pages',
          fields: [
            img('productsHero', 'Products page header'),
            img('aboutHero', 'About page header'),
            img('aboutStory', 'About page story image'),
            img('processHero', 'Supply Process page header'),
            img('galleryHero', 'Gallery page header'),
            img('contactHero', 'Contact page header'),
            img('quoteHero', 'Request a Quote page header'),
            img('legalHero', 'Privacy / Terms page header'),
          ],
        },
      ],
    },
  ],
}
