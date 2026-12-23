import type { CollectionConfig } from 'payload'

import { isAuthenticated } from '@/lib/access'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    group: 'Content',
    description:
      'Photographs used across the website. Replace the temporary licensed photographs with Golden Farms photography whenever available.',
    defaultColumns: ['filename', 'alt', 'credit', 'updatedAt'],
  },
  access: {
    read: () => true,
    create: isAuthenticated,
    update: isAuthenticated,
    delete: isAuthenticated,
  },
  hooks: {
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    {
      name: 'alt',
      label: 'Alternative text',
      type: 'text',
      required: true,
      admin: { description: 'Describe the photograph for screen readers and search engines.' },
    },
    {
      type: 'collapsible',
      label: 'Photo credit & licence',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'credit',
          type: 'text',
          admin: {
            description: 'Photographer / owner. Leave empty for Golden Farms’ own photographs.',
          },
        },
        { name: 'license', type: 'text' },
        { name: 'sourceUrl', type: 'text', label: 'Source URL' },
      ],
    },
  ],
  upload: {
    // Uploaded files live on disk. In production point MEDIA_DIR at a persistent volume (absolute path).
    ...(process.env.MEDIA_DIR ? { staticDir: process.env.MEDIA_DIR } : {}),
    // Raster images only: SVG can carry scripts and is refused.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    focalPoint: true,
    imageSizes: [{ name: 'thumbnail', width: 480 }],
    adminThumbnail: 'thumbnail',
  },
}
