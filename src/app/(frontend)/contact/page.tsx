import { Clock, Mail, MapPin, Navigation, Phone } from 'lucide-react'
import type { Metadata } from 'next'

import { pageMetadata } from '@/lib/metadata'

import { QuoteForm } from '@/components/forms/QuoteForm'
import { PageHero } from '@/components/sections/PageHero'
import { ArrowLink, buttonClass, ExternalButton } from '@/components/ui/Button'
import { WhatsAppIcon } from '@/components/ui/Icons'
import { businessLocation, contactPeople } from '@/lib/contact'
import { toImage } from '@/lib/media'
import { getPageImages, getSiteSettings } from '@/lib/payload'
import { BRAND } from '@/lib/site'
import { whatsappLink } from '@/lib/whatsapp'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const people = contactPeople(settings)
  const calls = people.map((c) => `${c.name} (${c.phone})`).join(' or ')
  const where = settings.address?.replace(/\s*\n\s*/g, ', ').replace(/\.$/, '')
  return pageMetadata({
    title: 'Contact Us',
    description: [
      calls ? `Call ${calls} about corn silage, wheat straw and paddy straw supply.` : 'Contact Golden Farms about corn silage, wheat straw and paddy straw supply.',
      where ? `Golden Farms, ${where}.` : null,
    ]
      .filter(Boolean)
      .join(' '),
    path: '/contact',
  })
}

export default async function ContactPage() {
  const [settings, images] = await Promise.all([getSiteSettings(), getPageImages()])
  const people = contactPeople(settings)
  const location = businessLocation(settings)
  const wa = whatsappLink(settings.whatsapp)
  const companyName = settings.companyName || BRAND.name
  const hasLocation = Boolean(settings.address || location.directionsUrl)

  return (
    <>
      <PageHero
        eyebrow="Contact Us"
        title="Let’s talk about your requirement."
        intro="Call, WhatsApp or send us a message. For pricing, the quote form helps us respond with the right details."
        crumbs={[{ name: 'Contact Us', href: '/contact' }]}
        image={toImage(images.contactHero)}
        compact
      />

      {(people.length > 0 || hasLocation) && (
        <section className="bg-ivory-deep py-16 md:py-24" aria-labelledby="speak-to-us">
          <div className="container-gf">
            <p className="eyebrow !text-brown-soft">Speak to us directly</p>
            <h2 id="speak-to-us" className="mt-3 text-heading">
              Call the Golden Farms team
            </h2>

            {people.length > 0 && (
              <ul className="mt-10 grid gap-5 md:grid-cols-2">
                {people.map((c) => (
                  <li
                    key={c.href}
                    className="flex flex-col justify-between gap-8 border-t-[3px] border-gold bg-white p-7 shadow-[0_1px_0_var(--color-line)] sm:p-9"
                  >
                    <div>
                      <p className="text-[0.75rem] font-bold uppercase tracking-[0.24em] text-brown-soft">
                        {c.name}
                      </p>
                      <a
                        href={c.href}
                        className="mt-3 block whitespace-nowrap font-display text-[clamp(1.75rem,1.3rem+1.8vw,2.6rem)] font-semibold leading-none text-brown hover:text-gold-deep"
                      >
                        {c.phone}
                      </a>
                    </div>
                    <a href={c.href} className={buttonClass('gold', 'w-full sm:w-auto sm:self-start')}>
                      <Phone className="size-4" aria-hidden /> Call Now
                      <span className="sr-only">: {c.name}, {c.phone}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}

            {hasLocation && (
              <div className="mt-5 grid overflow-hidden bg-brown text-ivory lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <div className="on-dark flex flex-col justify-center p-7 sm:p-10 lg:p-12">
                  <p className="eyebrow">Our location</p>
                  <p className="mt-4 font-display text-[2rem] font-semibold uppercase leading-none tracking-[0.04em] text-soft-gold">
                    {companyName}
                  </p>
                  {settings.address && (
                    <address className="mt-4 flex items-start gap-3 whitespace-pre-line text-[1.1rem] not-italic leading-relaxed text-ivory/90">
                      <MapPin className="mt-1 size-5 shrink-0 text-gold" aria-hidden />
                      {settings.address}
                    </address>
                  )}
                  <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                    {location.directionsUrl && (
                      <ExternalButton
                        href={location.directionsUrl}
                        variant="gold"
                        className="w-full sm:w-auto"
                        icon={<Navigation className="size-4" aria-hidden />}
                      >
                        Get Directions<span className="sr-only"> in Google Maps (opens in a new tab)</span>
                      </ExternalButton>
                    )}
                    {location.viewUrl && (
                      <a
                        href={location.viewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="whitespace-nowrap text-[0.8rem] font-bold uppercase tracking-[0.16em] text-ivory underline decoration-gold decoration-2 underline-offset-[6px] hover:text-soft-gold"
                      >
                        View on Google Maps<span className="sr-only"> (opens in a new tab)</span> ↗
                      </a>
                    )}
                  </div>
                </div>
                {location.embedUrl && (
                  <div className="relative min-h-[20rem] bg-ivory-deep lg:min-h-[26rem]">
                    <iframe
                      src={location.embedUrl}
                      title={`Map showing the location of ${companyName}`}
                      loading="lazy"
                      referrerPolicy="strict-origin-when-cross-origin"
                      className="absolute inset-0 size-full border-0"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      <section className="bg-ivory py-16 md:py-24">
        <div className="container-gf grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-heading">Other ways to reach us</h2>
            <ul className="mt-8 border-t border-line">
              {wa && (
                <ContactRow icon={<WhatsAppIcon className="size-5" />} label="WhatsApp">
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-gold-deep"
                  >
                    Message us on WhatsApp
                  </a>
                </ContactRow>
              )}
              {settings.email && (
                <ContactRow icon={<Mail className="size-5" />} label="Email">
                  <a href={`mailto:${settings.email}`} className="break-all hover:text-gold-deep">
                    {settings.email}
                  </a>
                </ContactRow>
              )}
              {settings.businessHours && (
                <ContactRow icon={<Clock className="size-5" />} label="Hours">
                  {settings.businessHours}
                </ContactRow>
              )}
            </ul>

            {wa && (
              <ExternalButton
                href={wa}
                variant="brown"
                className="mt-10 w-full sm:w-auto"
                icon={<WhatsAppIcon className="size-5" />}
              >
                WhatsApp Us
              </ExternalButton>
            )}

            <div className="mt-12 border-l-2 border-gold pl-6">
              <p className="font-display text-2xl font-semibold text-brown">Need bulk pricing?</p>
              <p className="mt-2 text-charcoal/80">
                The quote form captures quantity, unit and delivery location so we can respond with
                a useful quotation.
              </p>
              <ArrowLink href="/request-a-quote" className="mt-5">
                Request a quote
              </ArrowLink>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h2 className="sr-only">Send us a message</h2>
            <QuoteForm variant="contact" whatsapp={settings.whatsapp} />
          </div>
        </div>
      </section>
    </>
  )
}

function ContactRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode
  label: string
  children: React.ReactNode
}) {
  return (
    <li className="flex gap-5 border-b border-line py-6">
      <span className="mt-0.5 text-gold-deep" aria-hidden>
        {icon}
      </span>
      <div>
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.22em] text-brown-soft">
          {label}
        </p>
        <div className="mt-1 text-[1.1rem] font-semibold text-charcoal">{children}</div>
      </div>
    </li>
  )
}
