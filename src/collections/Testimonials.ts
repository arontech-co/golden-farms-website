import type { CollectionConfig } from 'payload'

import { isAuthenticated, publishedOrAuthenticated } from '@/lib/access'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: {
    useAsTitle: 'customerName',
    group: 'Content',
    description:
      'Only add genuine feedback received from real customers, with their permission. The homepage testimonial section appears automatically once at least one is published.',
  },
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
    {
      type: 'row',
      fields: [
        { name: 'customerName', type: 'text', required: true },
        { name: 'company', type: 'text' },
      ],
    },
    { name: 'feedback', type: 'textarea', required: true },
    { name: 'published', type: 'checkbox', defaultValue: false },
  ],
}
