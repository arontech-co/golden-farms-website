import type { CollectionConfig } from 'payload'

import { isAuthenticated, publishedOrAuthenticated } from '@/lib/access'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

const verifiedCheckbox = {
  name: 'verified',
  type: 'checkbox' as const,
  defaultValue: false,
  label: 'Verified — show on website',
  admin: {
    description: 'Only tick once Golden Farms has confirmed this information. Unverified rows stay hidden.',
  },
}

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'slug', 'published', 'displayOrder'],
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
    {
      type: 'row',
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: { description: 'URL segment, e.g. corn-silage → /products/corn-silage' },
          validate: (value: unknown) =>
            typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
              ? true
              : 'Use lowercase letters, numbers and hyphens only.',
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'published', type: 'checkbox', defaultValue: false },
        { name: 'displayOrder', type: 'number', defaultValue: 0 },
      ],
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Overview',
          fields: [
            {
              name: 'categoryLabel',
              type: 'text',
              admin: { description: 'Short label shown above the product name, e.g. “Livestock Forage”.' },
            },
            { name: 'shortDescription', type: 'textarea', required: true },
            {
              name: 'fullDescription',
              type: 'array',
              label: 'Full description (paragraphs)',
              fields: [{ name: 'paragraph', type: 'textarea', required: true }],
            },
            { name: 'featuredImage', type: 'upload', relationTo: 'media', required: true },
            {
              name: 'heroImage',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Wide image used at the top of the product page. Falls back to the featured image.' },
            },
            { name: 'galleryImages', type: 'upload', relationTo: 'media', hasMany: true },
          ],
        },
        {
          label: 'Features & applications',
          fields: [
            {
              name: 'features',
              label: 'Product features / key characteristics',
              type: 'array',
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'description', type: 'textarea' },
              ],
            },
            {
              name: 'applications',
              type: 'array',
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'description', type: 'textarea' },
              ],
            },
          ],
        },
        {
          label: 'Specifications & packaging',
          description:
            'Never publish specifications, nutritional values, packaging sizes or availability until they are verified.',
          fields: [
            {
              name: 'specifications',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true },
                    { name: 'value', type: 'text', required: true },
                  ],
                },
                verifiedCheckbox,
              ],
            },
            {
              name: 'packagingOptions',
              type: 'array',
              fields: [
                { name: 'option', type: 'text', required: true },
                { name: 'details', type: 'textarea' },
                verifiedCheckbox,
              ],
            },
            {
              name: 'storageNotes',
              label: 'Storage & handling notes',
              type: 'array',
              fields: [{ name: 'note', type: 'textarea', required: true }, verifiedCheckbox],
            },
          ],
        },
        {
          label: 'FAQs',
          fields: [
            {
              name: 'faqs',
              type: 'array',
              fields: [
                { name: 'question', type: 'text', required: true },
                { name: 'answer', type: 'textarea', required: true },
              ],
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            { name: 'seoTitle', type: 'text', admin: { description: 'Recommended: under 60 characters.' } },
            {
              name: 'seoDescription',
              type: 'textarea',
              admin: { description: 'Recommended: 120–160 characters.' },
            },
          ],
        },
      ],
    },
  ],
}
