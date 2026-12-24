import type { GlobalConfig } from 'payload'

import { isAuthenticated } from '@/lib/access'
import { revalidateGlobal } from '@/hooks/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: {
    group: 'Administration',
    description:
      'Company details used across the header, footer, contact page, WhatsApp buttons and search-engine data. Leave a field empty to hide it on the website.',
  },
  access: {
    read: () => true,
    update: isAuthenticated,
  },
  hooks: {
    afterChange: [revalidateGlobal],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'companyName', type: 'text', required: true, defaultValue: 'Golden Farms' },
        { name: 'establishedYear', type: 'number', defaultValue: 2025 },
      ],
    },
    {
      name: 'tagline',
      type: 'text',
      defaultValue: 'Cultivating Tomorrow’s Harvest Today',
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Not shown on the website: the header and footer always use the official emblem bundled with the website (public/brand/golden-farms-emblem.png).',
      },
    },
    {
      type: 'collapsible',
      label: 'Contact details',
      fields: [
        {
          name: 'contacts',
          label: 'Contact people',
          type: 'array',
          labels: { singular: 'Contact person', plural: 'Contact people' },
          admin: {
            description:
              'Shown, in this order, on the contact page, footer, header and quote page as tap-to-call numbers. The first person is used where only one number fits (desktop header).',
            initCollapsed: false,
          },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'name', type: 'text', required: true },
                {
                  name: 'phone',
                  type: 'text',
                  required: true,
                  admin: { description: 'Include country code, e.g. +91 98765 43210' },
                },
              ],
            },
          ],
        },
        {
          name: 'whatsapp',
          label: 'WhatsApp number',
          type: 'text',
          admin: {
            description:
              'Digits with country code, e.g. 919876543210. Used by every WhatsApp button. Leave empty to hide all WhatsApp buttons.',
          },
        },
        { name: 'email', type: 'email' },
        {
          name: 'address',
          label: 'Business address',
          type: 'textarea',
          admin: { description: 'Shown exactly as typed. Use new lines to break the address.' },
        },
        {
          name: 'mapUrl',
          label: 'Google Maps link',
          type: 'text',
          admin: {
            description:
              'Link opened by “View on Google Maps”. When empty it is built from the latitude and longitude below.',
          },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'latitude',
              type: 'number',
              min: -90,
              max: 90,
              admin: {
                step: 0.000001,
                description: 'Decimal degrees, e.g. 30.107359. Used for the map, directions and search data.',
              },
            },
            {
              name: 'longitude',
              type: 'number',
              min: -180,
              max: 180,
              admin: { step: 0.000001, description: 'Decimal degrees, e.g. 74.808434.' },
            },
          ],
        },
        {
          name: 'businessHours',
          type: 'text',
          admin: { description: 'Optional, e.g. “Mon–Sat, 9:00 am – 6:00 pm IST”. Hidden when empty.' },
        },
      ],
    },
    {
      name: 'socialLinks',
      type: 'array',
      labels: { singular: 'Social link', plural: 'Social links' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'platform',
              type: 'select',
              required: true,
              options: [
                { label: 'Facebook', value: 'facebook' },
                { label: 'Instagram', value: 'instagram' },
                { label: 'LinkedIn', value: 'linkedin' },
                { label: 'YouTube', value: 'youtube' },
                { label: 'X (Twitter)', value: 'x' },
              ],
            },
            { name: 'url', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'footerDescription',
      type: 'textarea',
    },
  ],
}
