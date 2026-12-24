import type { Product, SiteSetting } from '@/payload-types'

import { businessLocation, contactPeople } from './contact'
import { absoluteUrl, BRAND, SITE_URL } from './site'
import { brandAsset } from './brand-assets'
import { toImage } from './media'

/**
 * Organization / LocalBusiness structured data. Only includes facts present in Site Settings:
 * no opening hours, price range or ratings are emitted unless they are managed there.
 */
export function organizationSchema(settings: SiteSetting) {
  const sameAs = settings.socialLinks?.map((s) => s.url).filter(Boolean) ?? []
  const people = contactPeople(settings)
  const location = businessLocation(settings)
  const logo = absoluteUrl(brandAsset('/brand/icon-512.png'))
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    // LocalBusiness is a subtype of Organization, so the shared @id keeps product references valid.
    '@type': ['Organization', 'LocalBusiness'],
    '@id': `${SITE_URL}/#organization`,
    name: settings.companyName || BRAND.name,
    slogan: settings.tagline || BRAND.tagline,
    url: SITE_URL,
    logo,
    image: logo,
    foundingDate: String(settings.establishedYear ?? BRAND.established),
  }
  if (people.length) {
    data.telephone = people[0].phone
    data.contactPoint = people.map((c) => ({
      '@type': 'ContactPoint',
      name: c.name,
      telephone: c.phone.replace(/[^\d+]/g, ''),
      contactType: 'customer enquiries',
    }))
  }
  if (settings.email) data.email = settings.email
  if (settings.address) {
    data.address = {
      '@type': 'PostalAddress',
      streetAddress: settings.address
        .replace(/\s*\n\s*/g, ', ')
        .replace(/,?\s*India\.?$/i, '')
        .replace(/\.$/, ''),
      addressCountry: 'IN',
    }
  }
  if (location.coords) {
    data.geo = { '@type': 'GeoCoordinates', latitude: location.coords.lat, longitude: location.coords.lng }
  }
  if (location.viewUrl) data.hasMap = location.viewUrl
  if (sameAs.length) data.sameAs = sameAs
  return data
}

/** Product structured data. No offers/prices are published because pricing is quoted per enquiry. */
export function productSchema(product: Product) {
  const img = toImage(product.featuredImage)
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.seoDescription || product.shortDescription,
    url: absoluteUrl(`/products/${product.slug}`),
    category: product.categoryLabel || 'Agricultural products',
    ...(img ? { image: absoluteUrl(img.src) } : {}),
    brand: { '@type': 'Brand', name: BRAND.name },
    manufacturer: { '@id': `${SITE_URL}/#organization` },
  }
}

export function breadcrumbSchema(items: { name: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.href),
    })),
  }
}

export function faqSchema(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  }
}
