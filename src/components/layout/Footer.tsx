import { Mail, MapPin, Navigation, Phone } from 'lucide-react'
import Link from 'next/link'

import { WhatsAppIcon, WheatMark } from '@/components/ui/Icons'
import { Logo } from '@/components/ui/Logo'
import type { SiteSetting } from '@/payload-types'
import { businessLocation, contactPeople } from '@/lib/contact'
import { BRAND, NAV_LINKS } from '@/lib/site'
import { whatsappLink } from '@/lib/whatsapp'

const SOCIAL_LABEL: Record<string, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  x: 'X',
}

type Props = {
  settings: SiteSetting
  products: { slug: string; title: string }[]
  logoSrc?: string
}

export function Footer({ settings, products, logoSrc }: Props) {
  const year = new Date().getFullYear()
  const contacts = contactPeople(settings)
  const location = businessLocation(settings)
  const wa = whatsappLink(settings.whatsapp)
  const social = settings.socialLinks?.filter((s) => s.url) ?? []

  return (
    <footer className="on-dark relative overflow-hidden bg-charcoal text-ivory/80">
      <div className="container-gf grid gap-14 pb-12 pt-20 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)] lg:gap-20">
        <div>
          <Logo tone="light" size="lg" src={logoSrc} />
          <p className="mt-8 font-display text-[1.7rem] font-semibold leading-tight text-soft-gold">
            {settings.tagline || BRAND.tagline}
          </p>
          {settings.footerDescription && (
            <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-ivory/70">{settings.footerDescription}</p>
          )}
          {social.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2" aria-label="Social media">
              {social.map((s) => (
                <li key={s.id ?? s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-ivory underline decoration-gold/60 underline-offset-4 hover:text-soft-gold"
                  >
                    {SOCIAL_LABEL[s.platform] ?? s.platform} ↗
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="grid gap-10 sm:grid-cols-3">
          <FooterColumn title="Explore">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <FooterLink href={l.href}>{l.label}</FooterLink>
              </li>
            ))}
            <li>
              <FooterLink href="/request-a-quote">Request a Quote</FooterLink>
            </li>
          </FooterColumn>

          <FooterColumn title="Products">
            {products.map((p) => (
              <li key={p.slug}>
                <FooterLink href={`/products/${p.slug}`}>{p.title}</FooterLink>
              </li>
            ))}
            <li>
              <FooterLink href="/products">All products</FooterLink>
            </li>
          </FooterColumn>

          <FooterColumn title="Contact">
            {contacts.map((c) => (
              <li key={c.href}>
                <a href={c.href} className="group flex items-start gap-3">
                  <Phone className="mt-1 size-4 shrink-0 text-gold" aria-hidden />
                  <span>
                    <span className="block text-[0.72rem] font-bold uppercase tracking-[0.18em] text-ivory/60">
                      {c.name}
                    </span>
                    <span className="block whitespace-nowrap group-hover:text-soft-gold">{c.phone}</span>
                  </span>
                </a>
              </li>
            ))}
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 hover:text-soft-gold">
                  <WhatsAppIcon className="mt-0.5 size-4 shrink-0 text-gold" />
                  WhatsApp us
                </a>
              </li>
            )}
            {settings.email && (
              <li>
                <a href={`mailto:${settings.email}`} className="flex items-start gap-3 break-all hover:text-soft-gold">
                  <Mail className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                  {settings.email}
                </a>
              </li>
            )}
            {settings.address && (
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                <address className="whitespace-pre-line not-italic">{settings.address}</address>
              </li>
            )}
            {location.directionsUrl && (
              <li>
                <a
                  href={location.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 font-semibold text-ivory underline decoration-gold/60 underline-offset-4 hover:text-soft-gold"
                >
                  <Navigation className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                  <span>
                    Get directions<span className="sr-only"> in Google Maps (opens in a new tab)</span> ↗
                  </span>
                </a>
              </li>
            )}
          </FooterColumn>
        </div>
      </div>

      <div className="container-gf">
        <div className="flex flex-col gap-4 border-t border-ivory/15 py-6 text-[0.8rem] text-ivory/60 md:flex-row md:items-center md:justify-between">
          <p className="flex items-center gap-2">
            <WheatMark className="size-4 text-gold" />© {year} {settings.companyName || BRAND.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <FooterLink href="/privacy-policy">Privacy Policy</FooterLink>
            </li>
            <li>
              <FooterLink href="/terms-and-conditions">Terms and Conditions</FooterLink>
            </li>
            <li>
              <FooterLink href="/image-credits">Image Credits</FooterLink>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-sans text-[0.72rem] font-bold uppercase tracking-[0.22em] text-soft-gold">{title}</h2>
      <ul className="mt-5 grid gap-3 text-[0.95rem]">{children}</ul>
    </div>
  )
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="whitespace-nowrap transition-colors hover:text-soft-gold">
      {children}
    </Link>
  )
}
