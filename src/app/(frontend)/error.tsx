'use client'

import Link from 'next/link'

import { buttonClass } from '@/components/ui/Button'

/** Shown inside the site layout when a page fails to render (e.g. the database is briefly unavailable). */
export default function PageError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <section className="bg-ivory pb-24 pt-40 md:pb-32 md:pt-48">
      <div className="container-gf max-w-2xl">
        <p className="eyebrow">Temporarily unavailable</p>
        <h1 className="mt-4 text-display-s">This page could not be loaded.</h1>
        <p className="mt-6 text-lg leading-relaxed text-charcoal/80">
          Something went wrong on our side. Please try again in a moment. If you were sending an enquiry, it has not
          been lost — you can resubmit it, or reach us using the phone and WhatsApp details at the bottom of the page.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={() => retry()} className={buttonClass('gold')}>
            Try again
          </button>
          <Link href="/" className={buttonClass('outline-dark')}>
            Back to home
          </Link>
        </div>
      </div>
    </section>
  )
}
