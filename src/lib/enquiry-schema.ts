import { z } from 'zod'

import { ENQUIRY_PRODUCTS, QUANTITY_UNITS } from './enquiry-options'

const productValues = ENQUIRY_PRODUCTS.map((p) => p.value) as [string, ...string[]]
const unitValues = QUANTITY_UNITS.map((u) => u.value) as [string, ...string[]]

/** Collapse whitespace and strip control characters / angle brackets from free text. */
const clean = (max: number) =>
  z
    .string()
    .transform((v) => v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F<>]/g, '').replace(/[ \t]+/g, ' ').trim())
    .pipe(z.string().max(max, `Please keep this under ${max} characters.`))

const optionalText = (max: number) => clean(max).optional().default('')

export const PHONE_REGEX = /^\+?[0-9][0-9\s\-()]{6,18}[0-9]$/

export const enquirySchema = z
  .object({
    source: z.enum(['quote', 'contact']).default('quote'),
    customerName: clean(120).pipe(z.string().min(2, 'Please enter your full name.')),
    company: optionalText(160),
    phone: clean(24).pipe(z.string().regex(PHONE_REGEX, 'Please enter a valid phone number, including country code if outside India.')),
    email: clean(160)
      .pipe(z.union([z.literal(''), z.email('Please enter a valid email address.')]))
      .optional()
      .default(''),
    country: optionalText(80),
    state: optionalText(80),
    city: optionalText(80),
    product: z.enum(productValues, 'Please choose a product.').optional(),
    quantity: z
      .union([z.literal(''), z.coerce.number('Please enter a number.').positive('Quantity must be greater than zero.').max(1_000_000_000)])
      .optional(),
    unit: z.union([z.literal(''), z.enum(unitValues)]).optional(),
    deliveryLocation: optionalText(200),
    preferredPackaging: optionalText(160),
    message: optionalText(3000),
  })
  .superRefine((v, ctx) => {
    if (v.source !== 'quote') {
      if (!v.message) ctx.addIssue({ code: 'custom', path: ['message'], message: 'Please tell us how we can help.' })
      return
    }
    if (!v.product) ctx.addIssue({ code: 'custom', path: ['product'], message: 'Please choose a product.' })
    if (!v.country) ctx.addIssue({ code: 'custom', path: ['country'], message: 'Please enter your country.' })
    if (!v.state) ctx.addIssue({ code: 'custom', path: ['state'], message: 'Please enter your state or region.' })
    if (!v.city) ctx.addIssue({ code: 'custom', path: ['city'], message: 'Please enter your city.' })
    if (v.quantity === '' || v.quantity === undefined)
      ctx.addIssue({ code: 'custom', path: ['quantity'], message: 'Please enter the required quantity.' })
    if (!v.unit) ctx.addIssue({ code: 'custom', path: ['unit'], message: 'Please choose a unit.' })
  })

export type EnquiryInput = z.input<typeof enquirySchema>
export type EnquiryFieldErrors = Partial<Record<keyof EnquiryInput, string>>

export type EnquiryState =
  | { status: 'idle' }
  | { status: 'success'; reference: string }
  | { status: 'error'; message: string; fieldErrors?: EnquiryFieldErrors; values?: Record<string, string> }
