import type { SiteSetting } from '@/payload-types'

import { telLink } from './whatsapp'

export type ContactPerson = { name: string; phone: string; href: string }

/** Contact people from Site Settings that have a dialable number, in CMS order. */
export function contactPeople(settings: SiteSetting): ContactPerson[] {
  return (settings.contacts ?? []).flatMap((c) => {
    const href = telLink(c.phone)
    return href && c.name && c.phone ? [{ name: c.name.trim(), phone: c.phone.trim(), href }] : []
  })
}

export type BusinessLocation = {
  /** Present only when both coordinates are set and in range. */
  coords: { lat: number; lng: number } | null
  /** Opens the location in Google Maps. */
  viewUrl: string | null
  /** Opens Google Maps directions to the location (works in the app on mobile). */
  directionsUrl: string | null
  /** Embeddable map, only built from coordinates. */
  embedUrl: string | null
}

const isCoord = (v: unknown, max: number): v is number =>
  typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= max

/** Only allow http(s) links from the CMS, never javascript: or data: URLs. */
function safeHttpUrl(value: string | null | undefined) {
  if (!value) return null
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null
  } catch {
    return null
  }
}

export function businessLocation(settings: SiteSetting): BusinessLocation {
  const coords =
    isCoord(settings.latitude, 90) && isCoord(settings.longitude, 180)
      ? { lat: settings.latitude, lng: settings.longitude }
      : null
  const point = coords ? `${coords.lat},${coords.lng}` : null
  const address = settings.address?.replace(/\s*\n\s*/g, ', ').trim() || null
  const query = point ?? address

  return {
    coords,
    viewUrl:
      safeHttpUrl(settings.mapUrl) ??
      (point
        ? `https://www.google.com/maps?q=${point}`
        : address
          ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
          : null),
    directionsUrl: query
      ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query).replace(/%2C/g, ',')}`
      : null,
    embedUrl: point ? `https://www.google.com/maps?q=${point}&z=15&output=embed` : null,
  }
}
