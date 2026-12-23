import type { CollectionConfig } from 'payload'

import { isAuthenticated, publishedOrAuthenticated } from '@/lib/access'
import { GALLERY_CATEGORIES } from '@/lib/gallery-categories'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

export const Gallery: CollectionConfig = {
  slug: 'gallery',
  labels: { singular: 'Gallery item', plural: 'Gallery' },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'category', 'published', 'displayOrder'],
  },
  defaultSort: 'displayOrder',
  access: {
    read: publishedOrAuthenticated,
    create: isAuthenticated,
    update: isAuthenticated,
    delete: isAuthenticated,
  },
  hooks: {
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'image', type: 'upload', relationTo: 'media', required: true },
    {
      type: 'row',
      fields: [
        { name: 'category', type: 'select', required: true, options: [...GALLERY_CATEGORIES] },
        { name: 'displayOrder', type: 'number', defaultValue: 0 },
        { name: 'published', type: 'checkbox', defaultValue: true },
      ],
    },
    { name: 'description', type: 'textarea' },
  ],
}
