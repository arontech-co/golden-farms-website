/**
 * SMTP settings for outgoing email, read from environment variables.
 * Returns null when SMTP is not configured, in which case email is disabled.
 */
export type SmtpConfig = {
  host: string
  port: number
  secure: boolean
  user?: string
  pass?: string
  fromAddress: string
  fromName: string
}

export function smtpConfig(): SmtpConfig | null {
  const host = process.env.SMTP_HOST?.trim()
  const fromAddress = process.env.EMAIL_FROM_ADDRESS?.trim()
  if (!host || !fromAddress) return null

  const port = Number(process.env.SMTP_PORT) || 587
  return {
    host,
    port,
    // Port 465 uses implicit TLS; 587/25 upgrade with STARTTLS.
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465,
    user: process.env.SMTP_USER?.trim() || undefined,
    pass: process.env.SMTP_PASS || undefined,
    fromAddress,
    fromName: process.env.EMAIL_FROM_NAME?.trim() || 'Golden Farms Website',
  }
}

/** Where new-enquiry notifications go. Comma-separated list allowed. */
export function enquiryNotificationRecipients(fallback?: string | null): string[] {
  const raw = process.env.ENQUIRY_NOTIFICATION_EMAIL || fallback || ''
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s))
}
