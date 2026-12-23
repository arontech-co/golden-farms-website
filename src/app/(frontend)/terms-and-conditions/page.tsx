import type { Metadata } from 'next'

import { pageMetadata } from '@/lib/metadata'
import Link from 'next/link'

import { LegalPage } from '@/components/sections/LegalPage'
import { toImage } from '@/lib/media'
import { getPageImages, getSiteSettings } from '@/lib/payload'
import { BRAND } from '@/lib/site'

export const revalidate = 3600

export const metadata: Metadata = pageMetadata({
  title: 'Terms and Conditions',
  description:
    'Terms governing use of the Golden Farms website and enquiries or quotation requests submitted through it.',
  path: '/terms-and-conditions',
})

export default async function TermsPage() {
  const [settings, images] = await Promise.all([getSiteSettings(), getPageImages()])
  const name = settings.companyName || BRAND.name
  return (
    <LegalPage
      title="Terms and Conditions"
      href="/terms-and-conditions"
      updated="22 December 2026"
      image={toImage(images.legalHero)}
    >
      <p>
        These terms apply to your use of this website operated by {name}. By using the website you
        agree to them.
      </p>

      <h2>Website information</h2>
      <p>
        Content on this website describes our products and their typical applications for general
        information. It is not a specification, guarantee or offer. Product specifications,
        availability, packaging, pricing and delivery terms are confirmed only in a written
        quotation or agreement for a specific order.
      </p>

      <h2>Enquiries and quotations</h2>
      <p>
        Submitting an enquiry does not create a contract. A supply arrangement exists only once both
        parties have agreed the quotation and its terms. Quotations may be valid for a limited
        period and may change with market conditions, quantity, location and timing.
      </p>

      <h2>Suitability of products</h2>
      <p>
        Agricultural products vary naturally. Buyers are responsible for confirming that a product
        suits their intended use, including for animal feeding. We do not make nutritional,
        veterinary or performance claims on this website.
      </p>

      <h2>Accurate information</h2>
      <p>Please provide accurate details in any enquiry so that we can respond correctly.</p>

      <h2>Intellectual property</h2>
      <p>
        The Golden Farms name, emblem and website content belong to {name} or are used with
        permission. Some photographs are used under open licences and are credited on our{' '}
        <Link href="/image-credits">Image Credits</Link> page.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        We work to keep this website accurate and available, but we do not guarantee that it is
        error-free or uninterrupted. To the extent permitted by law, we are not liable for losses
        arising from use of the website.
      </p>

      <h2>Governing law</h2>
      <p>These terms are governed by the laws of India.</p>

      <h2>Contact</h2>
      <p>
        Questions about these terms? Please <Link href="/contact">contact us</Link>.
      </p>
    </LegalPage>
  )
}
