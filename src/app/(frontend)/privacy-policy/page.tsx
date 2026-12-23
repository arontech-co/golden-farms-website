import type { Metadata } from 'next'

import { pageMetadata } from '@/lib/metadata'
import Link from 'next/link'
import { Fragment } from 'react'

import { LegalPage } from '@/components/sections/LegalPage'
import { toImage } from '@/lib/media'
import { getPageImages, getSiteSettings } from '@/lib/payload'
import { contactPeople } from '@/lib/contact'
import { BRAND } from '@/lib/site'

export const revalidate = 3600

export const metadata: Metadata = pageMetadata({
  title: 'Privacy Policy',
  description:
    'How Golden Farms collects, uses and protects information submitted through this website, including quote requests.',
  path: '/privacy-policy',
})

export default async function PrivacyPage() {
  const [settings, images] = await Promise.all([getSiteSettings(), getPageImages()])
  const name = settings.companyName || BRAND.name
  return (
    <LegalPage
      title="Privacy Policy"
      href="/privacy-policy"
      updated="22 December 2026"
      image={toImage(images.legalHero)}
    >
      <p>
        This Privacy Policy explains how {name} (“we”, “us”) handles personal information submitted
        through this website. We aim to collect only what we need to respond to your enquiry.
      </p>

      <h2>Information we collect</h2>
      <p>
        When you submit the Request a Quote or Contact form, we collect the details you provide,
        which may include:
      </p>
      <ul>
        <li>your name, company or farm name, phone number and email address;</li>
        <li>your country, state, city and delivery location;</li>
        <li>product, quantity, unit, packaging preference and any message you write.</li>
      </ul>
      <p>
        Our server may also process technical information such as your IP address for security
        purposes, for example to prevent spam and abuse of our forms. We do not use advertising
        trackers on this website.
      </p>

      <h2>How we use your information</h2>
      <ul>
        <li>to respond to your enquiry and prepare a quotation;</li>
        <li>to communicate with you about your requirement by phone, WhatsApp or email;</li>
        <li>to keep a record of enquiries and the related supply arrangements;</li>
        <li>to protect this website from spam and misuse.</li>
      </ul>
      <p>We do not sell your personal information.</p>

      <h2>Storage and access</h2>
      <p>
        Enquiries are stored in our website’s administration system and are accessible only to
        authorised members of our team. We keep enquiry records for as long as needed to handle your
        requirement and meet our business and legal obligations.
      </p>

      <h2>WhatsApp and third-party services</h2>
      <p>
        If you contact us through WhatsApp, your messages are also handled under WhatsApp’s own
        terms and privacy policy. The map on our contact page is provided by Google Maps and is
        loaded from Google when you view that part of the page, so Google may receive your IP address
        and browser details under its own privacy policy. Links to third-party websites are provided
        for convenience; we are not responsible for their privacy practices.
      </p>

      <h2>Your choices</h2>
      <p>
        You may ask us to access, correct or delete the personal information you have submitted,
        subject to applicable law, including India’s Digital Personal Data Protection Act, 2023. To
        make a request, please <Link href="/contact">contact us</Link>.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this policy from time to time. The date at the top of this page shows when it
        last changed.
      </p>

      <h2>Contact</h2>
      <p>
        {name}
        {settings.address ? (
          <>
            <br />
            <span className="whitespace-pre-line">{settings.address}</span>
          </>
        ) : null}
        {contactPeople(settings).map((c) => (
          <Fragment key={c.href}>
            <br />
            {c.name}: <a href={c.href}>{c.phone}</a>
          </Fragment>
        ))}
        {settings.email ? (
          <>
            <br />
            Email: <a href={`mailto:${settings.email}`}>{settings.email}</a>
          </>
        ) : null}
      </p>
    </LegalPage>
  )
}
