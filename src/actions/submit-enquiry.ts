'use server'

import { headers } from 'next/headers'
import { after } from 'next/server'

import { formatEnquiryReference } from '@/collections/Enquiries'

import { enquirySchema, type EnquiryFieldErrors, type EnquiryState } from '@/lib/enquiry-schema'
import { getPayloadClient } from '@/lib/payload'
import { notifyNewEnquiry } from '@/lib/notifications/enquiry'
import { clientIp, rateLimit } from '@/lib/rate-limit'

const MIN_FILL_MS = 3000

export async function submitEnquiry(
  _prev: EnquiryState,
  formData: FormData,
): Promise<EnquiryState> {
  const raw = Object.fromEntries(
    [...formData.entries()]
      .filter(([, v]) => typeof v === 'string')
      .map(([k, v]) => [k, v as string]),
  )
  const values = { ...raw }
  delete values.website
  delete values.startedAt

  // Spam protection 1: honeypot field must stay empty. Pretend success so bots learn nothing.
  if (raw.website) return { status: 'success', reference: 'GF-RECEIVED' }

  // Spam protection 2: humans take a few seconds to fill the form.
  const startedAt = Number(raw.startedAt)
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS) {
    return {
      status: 'error',
      message: 'Please take a moment to review your details, then submit again.',
      values,
    }
  }

  // Spam protection 3: per-IP rate limit.
  // Without proxy headers every visitor shares one bucket, so it gets a much higher ceiling
  // (production should sit behind a reverse proxy that sets X-Real-IP / X-Forwarded-For).
  const ip = clientIp(await headers())
  const limited = ip === 'unknown' ? rateLimit('enquiry:unknown', 60) : rateLimit(`enquiry:${ip}`)
  if (!limited.ok) {
    return {
      status: 'error',
      message:
        'We have received several enquiries from your connection. Please try again in a few minutes, or contact us on WhatsApp.',
      values,
    }
  }

  const parsed = enquirySchema.safeParse(raw)
  if (!parsed.success) {
    const fieldErrors: EnquiryFieldErrors = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof EnquiryFieldErrors
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message
    }
    return { status: 'error', message: 'Please check the highlighted fields.', fieldErrors, values }
  }

  const d = parsed.data
  try {
    const payload = await getPayloadClient()
    const doc = await payload.create({
      collection: 'enquiries',
      overrideAccess: true, // public create is denied at the collection level; this trusted path is the only writer
      data: {
        status: 'new',
        source: d.source,
        submittedAt: new Date().toISOString(),
        customerName: d.customerName,
        company: d.company || undefined,
        phone: d.phone,
        email: d.email || undefined,
        country: d.country || undefined,
        state: d.state || undefined,
        city: d.city || undefined,
        product:
          (d.product as
            'corn-silage' | 'wheat-straw' | 'paddy-straw' | 'multiple' | 'general' | undefined) ??
          (d.source === 'contact' ? 'general' : undefined),
        quantity: typeof d.quantity === 'number' ? d.quantity : undefined,
        unit: d.unit ? (d.unit as 'tonnes' | 'kg' | 'other') : undefined,
        deliveryLocation: d.deliveryLocation || undefined,
        preferredPackaging: d.preferredPackaging || undefined,
        message: d.message || undefined,
      },
    })
    // Email the team after the response is sent; a notification failure never affects the customer.
    after(() => notifyNewEnquiry(payload, doc))
    return { status: 'success', reference: doc.reference ?? formatEnquiryReference(doc.id) }
  } catch (err) {
    console.error('[enquiry] failed to save', err instanceof Error ? err.message : err)
    return {
      status: 'error',
      message:
        'Sorry — we could not send your enquiry just now. Please try again, or reach us by phone or WhatsApp.',
      values,
    }
  }
}
