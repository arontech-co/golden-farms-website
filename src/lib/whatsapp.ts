export const DEFAULT_WHATSAPP_MESSAGE =
  'Hello Golden Farms, I am interested in your agricultural products. Please share product details and bulk pricing.'

export const productWhatsAppMessage = (productName: string) =>
  `Hello Golden Farms, I am interested in ${productName}. Please share product details, availability and bulk pricing.`

/** Returns a wa.me link, or null when no WhatsApp number is configured. */
export function whatsappLink(number: string | null | undefined, message = DEFAULT_WHATSAPP_MESSAGE) {
  const digits = (number ?? '').replace(/\D/g, '')
  if (digits.length < 8) return null
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export const telLink = (phone: string | null | undefined) => {
  const cleaned = (phone ?? '').replace(/[^\d+]/g, '')
  return cleaned.length >= 8 ? `tel:${cleaned}` : null
}
