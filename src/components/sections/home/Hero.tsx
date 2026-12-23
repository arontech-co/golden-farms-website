import Image from 'next/image'

import { ButtonLink } from '@/components/ui/Button'
import type { ImageData } from '@/lib/media'
import { BRAND } from '@/lib/site'

type Props = {
  image: ImageData | null
  productNames: string[]
  tagline: string
  established: number
}

export function Hero({ image, productNames, tagline, established }: Props) {
  return (
    <section className="on-dark relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-charcoal">
      {image && (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          priority
          sizes="100vw"
          quality={75}
          className="-z-20 object-cover"
          style={{ objectPosition: image.focal }}
        />
      )}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgba(48,36,25,0.88)_0%,rgba(48,36,25,0.55)_45%,rgba(48,36,25,0.1)_75%),linear-gradient(0deg,rgba(48,36,25,0.9)_0%,rgba(48,36,25,0)_45%)]"
      />

      <div className="container-gf relative pb-10 pt-36 md:pb-14">
        <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0 max-w-4xl">
            <p className="eyebrow animate-rise [animation-delay:120ms]">Golden Farms · Agricultural Products Supply</p>
            <h1 className="mt-5 animate-rise text-display text-ivory [animation-delay:220ms]">
              Rooted in Agriculture.
              <span className="block text-soft-gold">Growing with Purpose.</span>
            </h1>
            <p className="mt-7 max-w-xl animate-rise text-lg leading-relaxed text-ivory/85 [animation-delay:360ms] md:text-xl">
              Quality agricultural products and dependable supply solutions for farms, livestock businesses and
              agricultural buyers.
            </p>
            <div className="mt-10 flex animate-rise flex-col gap-3 [animation-delay:480ms] sm:flex-row">
              <ButtonLink href="/products" variant="gold">
                Explore Our Products
              </ButtonLink>
              <ButtonLink href="/request-a-quote" variant="outline-light">
                Request Bulk Pricing
              </ButtonLink>
            </div>
          </div>

          <Seal tagline={tagline} />
        </div>

        {/* Ledger strip */}
        <dl className="mt-14 grid animate-rise grid-cols-1 border-t border-ivory/20 text-ivory [animation-delay:640ms] sm:grid-cols-3">
          <LedgerItem term="Established" detail={String(established)} />
          <LedgerItem term="Agricultural products" detail={productNames.join(' · ') || 'Corn Silage · Wheat Straw · Paddy Straw'} />
          <LedgerItem term="Bulk supply" detail="Enquiries welcome" />
        </dl>
      </div>
    </section>
  )
}

function LedgerItem({ term, detail }: { term: string; detail: string }) {
  return (
    <div className="border-ivory/20 py-4 sm:border-l sm:px-6 sm:first:border-l-0 sm:first:pl-0">
      <dt className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-soft-gold">{term}</dt>
      <dd className="mt-1 font-display text-xl font-semibold text-ivory">{detail}</dd>
    </div>
  )
}

/** The official emblem ringed by the brand tagline. */
function Seal({ tagline }: { tagline: string }) {
  const ring = `${tagline.toUpperCase()} • EST. ${BRAND.established} • `
  return (
    <div className="relative hidden size-56 animate-fade [animation-delay:600ms] lg:block xl:size-64" aria-hidden>
      <svg viewBox="0 0 200 200" className="absolute inset-0 size-full animate-spin-slow text-soft-gold">
        <defs>
          <path id="seal-ring" d="M100,100 m-88,0 a88,88 0 1,1 176,0 a88,88 0 1,1 -176,0" />
        </defs>
        <text fontSize="10.2" letterSpacing="2.4" fill="currentColor" fontWeight="600">
          <textPath href="#seal-ring">{ring}</textPath>
        </text>
      </svg>
      <div className="absolute inset-[18%] overflow-hidden rounded-full shadow-[0_20px_50px_-10px_rgba(0,0,0,0.6)]">
        <Image src={BRAND.emblem} alt="" fill sizes="180px" loading="eager" className="object-cover" />
      </div>
    </div>
  )
}
