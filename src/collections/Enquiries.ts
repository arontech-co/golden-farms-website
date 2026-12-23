import type { CollectionAfterChangeHook, CollectionConfig, FieldAccess } from 'payload'

import { isAuthenticated } from '@/lib/access'
import { ENQUIRY_PRODUCTS, ENQUIRY_STATUSES, QUANTITY_UNITS } from '@/lib/enquiry-options'

/**
 * Customer enquiries. Never readable by the public.
 * Documents are created only by the server action in src/actions/submit-enquiry.ts
 * (which uses the Local API after validation), so public `create` is denied here.
 */
const staffOnly: FieldAccess = ({ req }) => Boolean(req.user)

export const formatEnquiryReference = (id: number | string) => `GF-${String(id).padStart(5, '0')}`

/** Give every new enquiry a human-friendly reference (GF-00001) based on its id. */
const assignReference: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation !== 'create' || doc.reference) return doc
  const reference = formatEnquiryReference(doc.id)
  await req.payload.update({
    collection: 'enquiries',
    id: doc.id,
    data: { reference },
    req,
    overrideAccess: true,
    depth: 0,
  })
  return { ...doc, reference }
}

export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  admin: {
    useAsTitle: 'customerName',
    group: 'Enquiries',
    defaultColumns: [
      'reference',
      'customerName',
      'company',
      'product',
      'quantity',
      'unit',
      'status',
      'submittedAt',
    ],
    listSearchableFields: ['reference', 'customerName', 'company', 'phone', 'email', 'city'],
    description:
      'Quote requests and contact messages submitted on the website. Private to signed-in staff — never shown publicly. Update the status as you follow up.',
    pagination: { defaultLimit: 25 },
  },
  defaultSort: '-createdAt',
  access: {
    read: isAuthenticated,
    create: () => false,
    update: isAuthenticated,
    delete: isAuthenticated,
  },
  hooks: {
    afterChange: [assignReference],
  },
  timestamps: true,
  fields: [
    {
      name: 'reference',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Shown to the customer after they submit. Quote it when you reply.',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      options: [...ENQUIRY_STATUSES],
      admin: { position: 'sidebar', description: 'Update as you follow up with the customer.' },
    },
    {
      name: 'source',
      type: 'select',
      defaultValue: 'quote',
      options: [
        { label: 'Request a Quote form', value: 'quote' },
        { label: 'Contact form', value: 'contact' },
      ],
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'submittedAt',
      label: 'Submission date',
      type: 'date',
      admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      access: { read: staffOnly, create: staffOnly, update: staffOnly },
      admin: { description: 'Private notes for the Golden Farms team. Never shown to customers.' },
    },
    {
      type: 'collapsible',
      label: 'Customer',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'customerName', type: 'text', required: true },
            { name: 'company', label: 'Company / Farm', type: 'text' },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'phone', type: 'text', required: true },
            { name: 'email', type: 'email' },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'country', type: 'text' },
            { name: 'state', type: 'text' },
            { name: 'city', type: 'text' },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Requirement',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'product', type: 'select', options: [...ENQUIRY_PRODUCTS] },
            { name: 'quantity', type: 'number', min: 0 },
            { name: 'unit', type: 'select', options: [...QUANTITY_UNITS] },
          ],
        },
        { name: 'deliveryLocation', type: 'text' },
        { name: 'preferredPackaging', type: 'text' },
        { name: 'message', label: 'Message / additional requirements', type: 'textarea' },
      ],
    },
  ],
}
