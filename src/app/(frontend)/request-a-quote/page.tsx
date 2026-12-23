import type { Metadata } from 'next'

import { pageMetadata } from '@/lib/metadata'

import { QuoteForm } from '@/components/forms/QuoteForm'
import { PageHero } from '@/components/sections/PageHero'
import { WhatsAppIcon } from '@/components/ui/Icons'
import { ENQUIRY_PRODUCTS } from '@/lib/enquiry-options'
import { toImage } from '@/lib/media'
import { getPageImages, getSiteSettings } from '@/lib/payload'
import { SUPPLY_STEPS } from '@/lib/process'
import { contactPeople } from '@/lib/contact'
import { whatsappLink } from '@/lib/whatsapp'

export const metadata: Metadata = pageMetadata({
  title: 'Request a Quote — Bulk Agricultural Products',
  description:
    'Request bulk pricing for corn silage, wheat straw or paddy straw. Share your quantity and delivery location and we will send a quotation.',
  path: '/request-a-quote',
})

export default async function RequestQuotePage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>
}) {
  const [{ product }, settings, images] = await Promise.all([
    searchParams,
    getSiteSettings(),
    getPageImages(),
  ])
  const defaultProduct = ENQUIRY_PRODUCTS.some((p) => p.value === product) ? product : undefined
  const wa = whatsappLink(settings.whatsapp)
  const people = contactPeople(settings)

  return (
    <>
      <PageHero
        eyebrow="Request a Quote"
        title="Tell us what you need."
        intro="Share your product, quantity and delivery location. We will discuss your requirement and send a quotation with the applicable supply details."
        crumbs={[{ name: 'Request a Quote', href: '/request-a-quote' }]}
        image={toImage(images.quoteHero)}
        compact
      />
      <section className="bg-ivory py-16 md:py-24">
        <div className="container-gf grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8 lg:order-2">
            <h2 className="sr-only">Quote request form</h2>
            <QuoteForm defaultProduct={defaultProduct} whatsapp={settings.whatsapp} />
          </div>
          <aside className="lg:col-span-4 lg:order-1">
            <div className="lg:sticky lg:top-32">
              <h2 className="text-[1.9rem] leading-tight">What happens next</h2>
              <ol className="mt-6 border-t border-line">
                {SUPPLY_STEPS.map((s) => (
                  <li key={s.number} className="flex gap-4 border-b border-line py-4">
                    <span className="font-display text-xl font-semibold text-gold-deep">
                      {s.number}
                    </span>
                    <span>
                      <span className="block font-semibold text-brown">{s.title}</span>
                      <span className="block text-sm text-charcoal/75">{s.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
              {(wa || people.length > 0) && (
                <div className="mt-10 bg-white p-6">
                  <p className="font-display text-2xl font-semibold text-brown">Prefer to talk?</p>
                  {wa && (
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 flex items-center gap-3 font-semibold text-brown hover:text-gold-deep"
                    >
                      <WhatsAppIcon className="size-5 text-whatsapp" /> WhatsApp us
                    </a>
                  )}
                  {people.map((c) => (
                    <a
                      key={c.href}
                      href={c.href}
                      className="mt-3 block font-semibold text-brown hover:text-gold-deep"
                    >
                      <span className="block text-[0.7rem] font-bold uppercase tracking-[0.2em] text-brown-soft">
                        {c.name}
                      </span>
                      <span className="whitespace-nowrap">Call {c.phone}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
