export const ENQUIRY_PRODUCTS = [
  { label: 'Corn Silage', value: 'corn-silage' },
  { label: 'Wheat Straw', value: 'wheat-straw' },
  { label: 'Paddy Straw', value: 'paddy-straw' },
  { label: 'More than one product', value: 'multiple' },
  { label: 'General enquiry', value: 'general' },
] as const

export const QUANTITY_UNITS = [
  { label: 'Tonnes', value: 'tonnes' },
  { label: 'KG', value: 'kg' },
  { label: 'Other', value: 'other' },
] as const

export const ENQUIRY_STATUSES = [
  { label: 'New', value: 'new' },
  { label: 'Contacted', value: 'contacted' },
  { label: 'Quotation Sent', value: 'quotation-sent' },
  { label: 'Converted', value: 'converted' },
  { label: 'Closed', value: 'closed' },
] as const

export type EnquiryProduct = (typeof ENQUIRY_PRODUCTS)[number]['value']
export type QuantityUnit = (typeof QUANTITY_UNITS)[number]['value']
