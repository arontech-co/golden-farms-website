import 'server-only'

import type { Payload } from 'payload'

import { enquiryNotificationRecipients, smtpConfig } from '@/lib/email-config'
import { ENQUIRY_PRODUCTS, QUANTITY_UNITS } from '@/lib/enquiry-options'
import { absoluteUrl } from '@/lib/site'
import type { Enquiry } from '@/payload-types'

/**
 * New-enquiry notifications for the Golden Farms team.
 *
 * Channels are independent: each one is enabled by its own configuration and a failure in one
 * never affects the others or the customer's submission. Email is implemented; a WhatsApp
 * (Business API) channel can be added later as another function called from `notifyNewEnquiry`.
 */
export async function notifyNewEnquiry(payload: Payload, enquiry: Enquiry): Promise<void> {
  await sendEnquiryEmail(payload, enquiry).catch((err) => {
    payload.logger.error(
      { err: err instanceof Error ? err.message : String(err), reference: enquiry.reference },
      '[enquiry] notification email failed — the enquiry is saved in the admin panel',
    )
  })
}

const productLabel = (v?: string | null) =>
  ENQUIRY_PRODUCTS.find((p) => p.value === v)?.label ?? 'Not specified'
const unitLabel = (v?: string | null) => QUANTITY_UNITS.find((u) => u.value === v)?.label ?? ''

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

/** Header-safe single line (no CR/LF), trimmed to a sensible length. */
const headerSafe = (s: string, max = 80) =>
  s
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, max)

async function sendEnquiryEmail(payload: Payload, e: Enquiry) {
  if (!smtpConfig()) {
    payload.logger.warn('[enquiry] SMTP is not configured — skipping notification email')
    return
  }

  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const to = enquiryNotificationRecipients(settings.email)
  if (to.length === 0) {
    payload.logger.warn(
      '[enquiry] no notification address — set ENQUIRY_NOTIFICATION_EMAIL or the email in Site Settings',
    )
    return
  }

  const reference = e.reference ?? `#${e.id}`
  const quantity =
    typeof e.quantity === 'number' ? `${e.quantity} ${unitLabel(e.unit)}`.trim() : 'Not specified'
  const location = [e.city, e.state, e.country].filter(Boolean).join(', ')
  const adminUrl = absoluteUrl(`/admin/collections/enquiries/${e.id}`)
  const kind = e.source === 'contact' ? 'contact message' : 'quote request'
  // Shown in India time, where the team works (the stored value is UTC).
  const submitted = `${new Date(e.submittedAt ?? e.createdAt).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  })} IST`

  const rows: [string, string][] = [
    ['Reference', reference],
    ['Type', e.source === 'contact' ? 'Contact form' : 'Request a Quote form'],
    ['Submitted', submitted],
    ['Name', e.customerName],
    ['Company / farm', e.company || '—'],
    ['Phone', e.phone],
    ['Email', e.email || '—'],
    ['Location', location || '—'],
    ['Product', productLabel(e.product)],
    ['Quantity', quantity],
    ['Delivery location', e.deliveryLocation || '—'],
    ['Packaging', e.preferredPackaging || '—'],
    ['Message', e.message || '—'],
  ]

  const text = [
    `New ${kind} from the Golden Farms website.`,
    '',
    ...rows.map(([k, v]) => `${k}: ${v}`),
    '',
    `Open in the admin panel: ${adminUrl}`,
  ].join('\n')

  const html = `<!doctype html><html><body style="font-family:Arial,Helvetica,sans-serif;color:#302419;background:#f8f4e9;padding:24px">
<table role="presentation" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2d5b4;border-collapse:collapse;width:100%">
<tr><td style="background:#58300f;color:#f8f4e9;padding:20px 24px;font-size:18px;font-weight:bold">New ${kind} · ${escapeHtml(reference)}</td></tr>
<tr><td style="padding:8px 24px 24px">
<table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px">
${rows
  .map(
    ([k, v]) =>
      `<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid #efe7d3;color:#6e4a2c;width:160px;vertical-align:top">${escapeHtml(k)}</td><td style="padding:8px 0;border-bottom:1px solid #efe7d3;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`,
  )
  .join('\n')}
</table>
<p style="margin:24px 0 0"><a href="${escapeHtml(adminUrl)}" style="background:#d9ad35;color:#302419;padding:12px 20px;text-decoration:none;font-weight:bold;display:inline-block">Open in admin panel</a></p>
</td></tr></table></body></html>`

  await payload.sendEmail({
    to,
    subject: headerSafe(
      `New ${kind} ${reference} — ${productLabel(e.product)}${typeof e.quantity === 'number' ? `, ${quantity}` : ''} — ${e.customerName}`,
      160,
    ),
    text,
    html,
    ...(e.email ? { replyTo: headerSafe(e.email, 254) } : {}),
  })
  payload.logger.info({ reference }, '[enquiry] notification email sent')
}
